import Foundation
import CoreLocation
import React

@objc(LocationTrackerModule)
class LocationTrackerModule: RCTEventEmitter, LocationTrackerDelegate {
  private var hasListeners = false

  override init() {
    super.init()
    LocationTracker.shared.delegate = self
  }

  @objc override static func requiresMainQueueSetup() -> Bool {
    return false
  }

  override func supportedEvents() -> [String] {
    return ["onLocationUpdate", "onLocationError"]
  }

  override func startObserving() {
    hasListeners = true
    LocationTracker.shared.delegate = self
  }

  override func stopObserving() {
    hasListeners = false
  }

  @objc func startTracking(_ distanceFilter: Double) {
    DispatchQueue.main.async {
      LocationTracker.shared.startTracking(distanceFilter: distanceFilter)
    }
  }

  @objc func stopTracking() {
    DispatchQueue.main.async {
      LocationTracker.shared.stopTracking()
    }
  }

  // MARK: - LocationTrackerDelegate

  func locationTracker(_ tracker: LocationTracker, didUpdateLocation location: CLLocation) {
    guard hasListeners else { return }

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

    sendEvent(withName: "onLocationUpdate", body: body)
  }

  func locationTracker(_ tracker: LocationTracker, didFailWithError error: Error) {
    guard hasListeners else { return }
    sendEvent(withName: "onLocationError", body: ["message": error.localizedDescription])
  }
}
