package com.locationtracker;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import java.util.ArrayList;
import java.util.List;

public class LocationDatabaseHelper extends SQLiteOpenHelper {
    
    private static final String DATABASE_NAME = "location_tracker.db";
    private static final int DATABASE_VERSION = 1;
    
    // Table name
    private static final String TABLE_LOCATIONS = "locations";
    
    // Column names
    private static final String COLUMN_ID = "id";
    private static final String COLUMN_MOBILE_NUMBER = "mobile_number";
    private static final String COLUMN_LATITUDE = "latitude";
    private static final String COLUMN_LONGITUDE = "longitude";
    private static final String COLUMN_TIMESTAMP = "timestamp";
    
    // Create table SQL
    private static final String CREATE_TABLE_LOCATIONS = "CREATE TABLE " + TABLE_LOCATIONS + " ("
            + COLUMN_ID + " INTEGER PRIMARY KEY AUTOINCREMENT, "
            + COLUMN_MOBILE_NUMBER + " TEXT NOT NULL, "
            + COLUMN_LATITUDE + " REAL NOT NULL, "
            + COLUMN_LONGITUDE + " REAL NOT NULL, "
            + COLUMN_TIMESTAMP + " INTEGER NOT NULL"
            + ")";
    
    public LocationDatabaseHelper(Context context) {
        super(context, DATABASE_NAME, null, DATABASE_VERSION);
    }
    
    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL(CREATE_TABLE_LOCATIONS);
    }
    
    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_LOCATIONS);
        onCreate(db);
    }
    
    // Insert location data
    public long insertLocation(LocationData locationData) {
        SQLiteDatabase db = this.getWritableDatabase();
        ContentValues values = new ContentValues();
        
        values.put(COLUMN_MOBILE_NUMBER, locationData.getMobileNumber());
        values.put(COLUMN_LATITUDE, locationData.getLatitude());
        values.put(COLUMN_LONGITUDE, locationData.getLongitude());
        values.put(COLUMN_TIMESTAMP, locationData.getTimestamp());
        
        long id = db.insert(TABLE_LOCATIONS, null, values);
        db.close();
        
        return id;
    }
    
    // Get all locations for a mobile number
    public List<LocationData> getLocationsByMobileNumber(String mobileNumber) {
        List<LocationData> locations = new ArrayList<>();
        SQLiteDatabase db = this.getReadableDatabase();
        
        String selection = COLUMN_MOBILE_NUMBER + " = ?";
        String[] selectionArgs = {mobileNumber};
        String orderBy = COLUMN_TIMESTAMP + " DESC";
        
        Cursor cursor = db.query(TABLE_LOCATIONS, null, selection, selectionArgs, null, null, orderBy);
        
        if (cursor != null && cursor.moveToFirst()) {
            do {
                LocationData location = new LocationData(
                    cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_ID)),
                    cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_MOBILE_NUMBER)),
                    cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LATITUDE)),
                    cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LONGITUDE)),
                    cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_TIMESTAMP))
                );
                locations.add(location);
            } while (cursor.moveToNext());
            
            cursor.close();
        }
        
        db.close();
        return locations;
    }
    
    // Get latest location for a mobile number
    public LocationData getLatestLocation(String mobileNumber) {
        SQLiteDatabase db = this.getReadableDatabase();
        LocationData location = null;
        
        String selection = COLUMN_MOBILE_NUMBER + " = ?";
        String[] selectionArgs = {mobileNumber};
        String orderBy = COLUMN_TIMESTAMP + " DESC";
        String limit = "1";
        
        Cursor cursor = db.query(TABLE_LOCATIONS, null, selection, selectionArgs, null, null, orderBy, limit);
        
        if (cursor != null && cursor.moveToFirst()) {
            location = new LocationData(
                cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_ID)),
                cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_MOBILE_NUMBER)),
                cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LATITUDE)),
                cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LONGITUDE)),
                cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_TIMESTAMP))
            );
            cursor.close();
        }
        
        db.close();
        return location;
    }
    
    // Get all locations
    public List<LocationData> getAllLocations() {
        List<LocationData> locations = new ArrayList<>();
        SQLiteDatabase db = this.getReadableDatabase();
        
        String orderBy = COLUMN_TIMESTAMP + " DESC";
        Cursor cursor = db.query(TABLE_LOCATIONS, null, null, null, null, null, orderBy);
        
        if (cursor != null && cursor.moveToFirst()) {
            do {
                LocationData location = new LocationData(
                    cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_ID)),
                    cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_MOBILE_NUMBER)),
                    cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LATITUDE)),
                    cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LONGITUDE)),
                    cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_TIMESTAMP))
                );
                locations.add(location);
            } while (cursor.moveToNext());
            
            cursor.close();
        }
        
        db.close();
        return locations;
    }
    
    // Delete locations older than specified timestamp
    public int deleteOldLocations(long olderThanTimestamp) {
        SQLiteDatabase db = this.getWritableDatabase();
        
        String whereClause = COLUMN_TIMESTAMP + " < ?";
        String[] whereArgs = {String.valueOf(olderThanTimestamp)};
        
        int deletedRows = db.delete(TABLE_LOCATIONS, whereClause, whereArgs);
        db.close();
        
        return deletedRows;
    }
    
    // Delete all locations for a mobile number
    public int deleteLocationsByMobileNumber(String mobileNumber) {
        SQLiteDatabase db = this.getWritableDatabase();
        
        String whereClause = COLUMN_MOBILE_NUMBER + " = ?";
        String[] whereArgs = {mobileNumber};
        
        int deletedRows = db.delete(TABLE_LOCATIONS, whereClause, whereArgs);
        db.close();
        
        return deletedRows;
    }
    
    // Get count of locations
    public int getLocationCount() {
        SQLiteDatabase db = this.getReadableDatabase();
        Cursor cursor = db.rawQuery("SELECT COUNT(*) FROM " + TABLE_LOCATIONS, null);
        
        int count = 0;
        if (cursor != null && cursor.moveToFirst()) {
            count = cursor.getInt(0);
            cursor.close();
        }
        
        db.close();
        return count;
    }
}
