package com.locationtracker;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.location.Location;
import android.os.Bundle;
import android.telephony.TelephonyManager;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.tasks.OnSuccessListener;

public class MainActivity extends AppCompatActivity {
    
    private static final int PERMISSION_REQUEST_CODE = 1000;
    
    private EditText etMobileNumber;
    private Button btnStartTracking, btnStopTracking, btnGetCurrentLocation;
    private TextView tvLocationInfo, tvStatus;
    
    private FusedLocationProviderClient fusedLocationClient;
    private LocationDatabaseHelper dbHelper;
    
    private boolean isTrackingActive = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        
        initializeViews();
        setupLocationClient();
        setupDatabase();
        checkPermissions();
        setupClickListeners();
    }
    
    private void initializeViews() {
        etMobileNumber = findViewById(R.id.et_mobile_number);
        btnStartTracking = findViewById(R.id.btn_start_tracking);
        btnStopTracking = findViewById(R.id.btn_stop_tracking);
        btnGetCurrentLocation = findViewById(R.id.btn_get_current_location);
        tvLocationInfo = findViewById(R.id.tv_location_info);
        tvStatus = findViewById(R.id.tv_status);
        
        // Initially disable stop tracking button
        btnStopTracking.setEnabled(false);
    }
    
    private void setupLocationClient() {
        fusedLocationClient = LocationServices.getFusedLocationProviderClient(this);
    }
    
    private void setupDatabase() {
        dbHelper = new LocationDatabaseHelper(this);
    }
    
    private void setupClickListeners() {
        btnStartTracking.setOnClickListener(v -> startLocationTracking());
        btnStopTracking.setOnClickListener(v -> stopLocationTracking());
        btnGetCurrentLocation.setOnClickListener(v -> getCurrentLocation());
    }
    
    private void checkPermissions() {
        String[] permissions = {
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION,
            Manifest.permission.READ_PHONE_STATE,
            Manifest.permission.SEND_SMS
        };
        
        boolean allPermissionsGranted = true;
        for (String permission : permissions) {
            if (ContextCompat.checkSelfPermission(this, permission) != PackageManager.PERMISSION_GRANTED) {
                allPermissionsGranted = false;
                break;
            }
        }
        
        if (!allPermissionsGranted) {
            ActivityCompat.requestPermissions(this, permissions, PERMISSION_REQUEST_CODE);
        } else {
            tryToGetPhoneNumber();
        }
    }
    
    private void tryToGetPhoneNumber() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) {
            TelephonyManager telephonyManager = (TelephonyManager) getSystemService(TELEPHONY_SERVICE);
            if (telephonyManager != null) {
                try {
                    String phoneNumber = telephonyManager.getLine1Number();
                    if (phoneNumber != null && !phoneNumber.isEmpty()) {
                        etMobileNumber.setText(phoneNumber);
                    }
                } catch (SecurityException e) {
                    // Permission not granted or restricted
                }
            }
        }
    }
    
    private void startLocationTracking() {
        String mobileNumber = etMobileNumber.getText().toString().trim();
        
        if (mobileNumber.isEmpty()) {
            Toast.makeText(this, "Please enter mobile number", Toast.LENGTH_SHORT).show();
            return;
        }
        
        if (!hasLocationPermission()) {
            Toast.makeText(this, "Location permission required", Toast.LENGTH_SHORT).show();
            return;
        }
        
        Intent serviceIntent = new Intent(this, LocationTrackingService.class);
        serviceIntent.putExtra("mobile_number", mobileNumber);
        startForegroundService(serviceIntent);
        
        isTrackingActive = true;
        btnStartTracking.setEnabled(false);
        btnStopTracking.setEnabled(true);
        tvStatus.setText("Status: Tracking Active");
        
        Toast.makeText(this, "Location tracking started", Toast.LENGTH_SHORT).show();
    }
    
    private void stopLocationTracking() {
        Intent serviceIntent = new Intent(this, LocationTrackingService.class);
        stopService(serviceIntent);
        
        isTrackingActive = false;
        btnStartTracking.setEnabled(true);
        btnStopTracking.setEnabled(false);
        tvStatus.setText("Status: Tracking Stopped");
        
        Toast.makeText(this, "Location tracking stopped", Toast.LENGTH_SHORT).show();
    }
    
    private void getCurrentLocation() {
        if (!hasLocationPermission()) {
            Toast.makeText(this, "Location permission required", Toast.LENGTH_SHORT).show();
            return;
        }
        
        fusedLocationClient.getLastLocation()
            .addOnSuccessListener(this, new OnSuccessListener<Location>() {
                @Override
                public void onSuccess(Location location) {
                    if (location != null) {
                        String locationInfo = "Latitude: " + location.getLatitude() + 
                                            "\nLongitude: " + location.getLongitude() +
                                            "\nAccuracy: " + location.getAccuracy() + " meters" +
                                            "\nTimestamp: " + new java.util.Date(location.getTime());
                        tvLocationInfo.setText(locationInfo);
                        
                        // Save location to database
                        String mobileNumber = etMobileNumber.getText().toString().trim();
                        if (!mobileNumber.isEmpty()) {
                            LocationData locationData = new LocationData(
                                mobileNumber, 
                                location.getLatitude(), 
                                location.getLongitude(),
                                System.currentTimeMillis()
                            );
                            dbHelper.insertLocation(locationData);
                        }
                    } else {
                        tvLocationInfo.setText("Unable to get current location");
                        Toast.makeText(MainActivity.this, "Unable to get location", Toast.LENGTH_SHORT).show();
                    }
                }
            });
    }
    
    private boolean hasLocationPermission() {
        return ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
               ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }
    
    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        
        if (requestCode == PERMISSION_REQUEST_CODE) {
            boolean allPermissionsGranted = true;
            for (int result : grantResults) {
                if (result != PackageManager.PERMISSION_GRANTED) {
                    allPermissionsGranted = false;
                    break;
                }
            }
            
            if (allPermissionsGranted) {
                Toast.makeText(this, "All permissions granted", Toast.LENGTH_SHORT).show();
                tryToGetPhoneNumber();
            } else {
                Toast.makeText(this, "Some permissions denied. App may not work properly.", Toast.LENGTH_LONG).show();
            }
        }
    }
    
    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (dbHelper != null) {
            dbHelper.close();
        }
    }
}
