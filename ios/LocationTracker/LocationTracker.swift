import Foundation
import CoreLocation

protocol LocationTrackerDelegate: AnyObject {
  func locationTracker(_ tracker: LocationTracker, didUpdateLocation location: CLLocation)
  func locationTracker(_ tracker: LocationTracker, didFailWithError error: Error)
}

class LocationTracker: NSObject, CLLocationManagerDelegate {
  static let shared = LocationTracker()

  weak var delegate: LocationTrackerDelegate?

  private let locationManager = CLLocationManager()
  private(set) var isTracking = false
  private var distanceFilter: Double = kCLDistanceFilterNone

  /// Base URL for sending location updates from native code (used when JS is unavailable).
  var apiBaseURL: String?

  private override init() {
    super.init()
    locationManager.delegate = self
    locationManager.desiredAccuracy = kCLLocationAccuracyBest
    locationManager.distanceFilter = kCLDistanceFilterNone
    locationManager.allowsBackgroundLocationUpdates = true
    locationManager.pausesLocationUpdatesAutomatically = false
    locationManager.showsBackgroundLocationIndicator = true
  }

  func startTracking(distanceFilter: Double) {
    guard !isTracking else { return }

    self.distanceFilter = distanceFilter
    locationManager.distanceFilter = distanceFilter <= 0 ? kCLDistanceFilterNone : distanceFilter

    let status = locationManager.authorizationStatus
    switch status {
    case .notDetermined:
      locationManager.requestWhenInUseAuthorization()
    case .authorizedWhenInUse, .authorizedAlways:
      beginLocationUpdates()
    case .denied, .restricted:
      delegate?.locationTracker(self, didFailWithError: LocationTrackerError.permissionDenied)
    @unknown default:
      delegate?.locationTracker(self, didFailWithError: LocationTrackerError.unknownAuthorization)
    }
  }

  func stopTracking() {
    guard isTracking else { return }
    locationManager.stopUpdatingLocation()
    locationManager.stopMonitoringSignificantLocationChanges()
    isTracking = false
  }

  /// Called by AppDelegate when the app is relaunched due to a location event.
  func handleLaunchForLocationEvent() {
    locationManager.startMonitoringSignificantLocationChanges()
    isTracking = true
  }

  private func beginLocationUpdates() {
    locationManager.startUpdatingLocation()
    locationManager.startMonitoringSignificantLocationChanges()
    isTracking = true
  }

  private func sendLocationToAPI(_ location: CLLocation) {
    guard let baseURL = apiBaseURL, let url = URL(string: "\(baseURL)/locations") else { return }

    let body: [String: Any] = [
      "latitude": location.coordinate.latitude,
      "longitude": location.coordinate.longitude,
      "accuracy": location.horizontalAccuracy,
      "altitude": location.altitude,
      "altitudeAccuracy": location.verticalAccuracy,
      "speed": location.speed,
      "heading": location.course,
      "timestamp": location.timestamp.timeIntervalSince1970 * 1000,
    ]

    var request = URLRequest(url: url)
    request.httpMethod = "POST"
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.httpBody = try? JSONSerialization.data(withJSONObject: body)

    URLSession.shared.dataTask(with: request).resume()
  }

  // MARK: - CLLocationManagerDelegate

  func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
    guard let location = locations.last else { return }

    if delegate != nil {
      delegate?.locationTracker(self, didUpdateLocation: location)
    } else {
      // No JS listener available (app terminated/suspended) — send directly to API
      sendLocationToAPI(location)
    }
  }

  func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
    delegate?.locationTracker(self, didFailWithError: error)
  }

  func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
    let status = manager.authorizationStatus
    if status == .authorizedWhenInUse || status == .authorizedAlways {
      if !isTracking {
        beginLocationUpdates()
      }
    }
  }
}

enum LocationTrackerError: LocalizedError {
  case permissionDenied
  case unknownAuthorization

  var errorDescription: String? {
    switch self {
    case .permissionDenied:
      return "Location permission denied"
    case .unknownAuthorization:
      return "Unknown authorization status"
    }
  }
}
