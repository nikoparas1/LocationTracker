#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface RCT_EXTERN_MODULE(LocationTrackerModule, RCTEventEmitter)

RCT_EXTERN_METHOD(startTracking:(double)distanceFilter)
RCT_EXTERN_METHOD(stopTracking)

@end
