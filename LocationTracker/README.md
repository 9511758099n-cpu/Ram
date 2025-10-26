# Location Tracker Android App

An Android application that tracks location using mobile numbers and stores the data locally on the device.

## Features

- **Mobile Number Integration**: Associates location data with mobile phone numbers
- **Real-time Location Tracking**: Continuous background location tracking service
- **Current Location**: Get one-time current location information
- **Local Database Storage**: All location data stored securely on device using SQLite
- **Background Service**: Foreground service for continuous location tracking
- **Permission Management**: Proper handling of location and phone permissions
- **User-friendly Interface**: Clean, intuitive Material Design interface

## Components

### Core Classes

1. **MainActivity.java**: Main activity with user interface and permission handling
2. **LocationTrackingService.java**: Background service for continuous location tracking
3. **LocationData.java**: Data model for location information
4. **LocationDatabaseHelper.java**: SQLite database helper for data persistence

### Key Features

- **Automatic Phone Number Detection**: Attempts to auto-detect device phone number
- **Foreground Service**: Ensures location tracking continues in background
- **Database Storage**: Stores location history with timestamps
- **Permission Handling**: Requests and manages all necessary permissions
- **Notification Updates**: Shows current location in notification bar

## Permissions Required

- `ACCESS_FINE_LOCATION`: For precise location tracking
- `ACCESS_COARSE_LOCATION`: For general location tracking
- `READ_PHONE_STATE`: To read device phone number
- `SEND_SMS`: For sharing location via SMS (optional)
- `FOREGROUND_SERVICE`: For background location tracking
- `FOREGROUND_SERVICE_LOCATION`: For location-based foreground service

## How to Use

1. **Install the App**: Build and install on Android device (API 24+)
2. **Grant Permissions**: Allow location and phone permissions when prompted
3. **Enter Mobile Number**: Input your mobile number or use auto-detected number
4. **Start Tracking**: Tap "Start Location Tracking" for continuous tracking
5. **Current Location**: Use "Get Current Location" for one-time location fetch
6. **Stop Tracking**: Tap "Stop Location Tracking" to end background tracking

## Technical Details

### Database Schema

```sql
CREATE TABLE locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mobile_number TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    timestamp INTEGER NOT NULL
)
```

### Location Update Frequency

- **Update Interval**: 30 seconds
- **Fastest Interval**: 15 seconds
- **Priority**: High accuracy GPS

### Background Service

- Runs as foreground service with persistent notification
- Automatically restarts if killed by system
- Updates notification with current location
- Stores all location updates in local database

## Build Requirements

- **Android Studio**: Latest version
- **Min SDK**: 24 (Android 7.0)
- **Target SDK**: 34 (Android 14)
- **Java Version**: 1.8
- **Google Play Services**: Location services

## Dependencies

```gradle
implementation 'androidx.appcompat:appcompat:1.6.1'
implementation 'com.google.android.material:material:1.9.0'
implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
implementation 'com.google.android.gms:play-services-location:21.0.1'
implementation 'androidx.room:room-runtime:2.5.0'
implementation 'androidx.lifecycle:lifecycle-service:2.6.2'
```

## Privacy & Security

- **Local Storage Only**: All data stored locally on device
- **No Network Transmission**: No location data sent to external servers
- **User Control**: User can start/stop tracking at any time
- **Permission-based**: Requires explicit user permission for all operations

## Installation

1. Open the project in Android Studio
2. Build the project (`Build -> Make Project`)
3. Connect Android device or use emulator
4. Run the app (`Run -> Run 'app'`)

## Future Enhancements

- Location sharing via SMS
- Export location history
- Map visualization
- Location-based alerts
- Multiple user profiles
- Cloud backup (optional)

## Troubleshooting

### Common Issues

1. **Location Not Working**: Ensure GPS is enabled and permissions granted
2. **Service Stops**: Check battery optimization settings
3. **Phone Number Not Detected**: Manually enter phone number
4. **Permissions Denied**: Go to Settings -> Apps -> Location Tracker -> Permissions

### Battery Optimization

To ensure continuous tracking, disable battery optimization for the app:
1. Go to Settings -> Battery -> Battery Optimization
2. Find "Location Tracker" and set to "Don't optimize"

## License

This project is for educational and personal use. Ensure compliance with local privacy laws when using location tracking features.
