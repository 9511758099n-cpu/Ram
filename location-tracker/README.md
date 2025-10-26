# 📍 Location Tracker App

A responsive web application for tracking locations associated with mobile numbers. Built with vanilla HTML, CSS, and JavaScript.

## 🌟 Features

- **Contact Management**: Add contacts with mobile numbers
- **Location Tracking**: Get current location using HTML5 Geolocation API
- **Interactive Map**: View locations on an interactive map using Leaflet.js
- **Location History**: Track and view location history
- **Data Export**: Export all data as JSON
- **Location Sharing**: Share current location via various methods
- **Responsive Design**: Works on desktop and mobile devices
- **Local Storage**: Data persists in browser storage

## 🚀 Getting Started

### Prerequisites

- Modern web browser with JavaScript enabled
- Internet connection (for map tiles)
- HTTPS connection (required for geolocation API)

### Installation

1. Clone or download the project files
2. Open `index.html` in a web browser
3. Allow location permissions when prompted

### File Structure

```
location-tracker/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # Stylesheet
├── js/
│   └── app.js          # Main JavaScript application
└── README.md           # This file
```

## 📱 Usage

### Adding Contacts

1. Enter a contact name and mobile number
2. Click "Add Contact" to save
3. Contact will appear in the contacts list

### Getting Your Location

1. Click "📍 Get My Location" button
2. Allow location permissions if prompted
3. Your current location will be displayed and added to history
4. Location marker will appear on the map

### Sharing Location

1. Get your current location first
2. Click "📤 Share Location"
3. Use the native share API or copy the location link

### Viewing Location History

- All location requests are saved in the history section
- Click on any history item to view details
- Use "🗑️ Clear History" to remove all history

### Simulating Contact Locations

- Click "📍 Simulate Location" on any contact
- This adds a random location marker for demonstration
- Useful for testing the app functionality

### Exporting Data

- Click "📥 Export Data" to download all data as JSON
- Includes contacts, location history, and metadata

## 🛠️ Technical Details

### Technologies Used

- **HTML5**: Structure and geolocation API
- **CSS3**: Styling with gradients, animations, and responsive design
- **JavaScript (ES6+)**: Application logic and DOM manipulation
- **Leaflet.js**: Interactive maps
- **OpenStreetMap**: Map tiles
- **localStorage**: Client-side data persistence

### Key Features Implementation

#### Geolocation API
- Uses `navigator.geolocation.getCurrentPosition()`
- Handles permissions and error states
- Configurable accuracy and timeout settings

#### Local Storage
- Saves contacts and location history
- Automatic data persistence
- JSON serialization for complex data structures

#### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Touch-friendly interface

#### Error Handling
- Comprehensive error messages
- Graceful fallbacks for unsupported features
- User-friendly notifications

## 🔒 Privacy & Security

- All data is stored locally in the browser
- No data is sent to external servers
- Location data is only accessed with user permission
- Users can clear all data at any time

## 🌐 Browser Compatibility

- Chrome/Chromium 50+
- Firefox 52+
- Safari 11+
- Edge 79+

**Note**: HTTPS is required for geolocation API to work

## 📋 API Reference

### LocationTracker Class

#### Methods

- `addContact()`: Add a new contact
- `removeContact(id)`: Remove a contact
- `getCurrentLocation()`: Get current position
- `shareCurrentLocation()`: Share location
- `simulateLocation(contactId)`: Add simulated location for testing
- `clearHistory()`: Clear location history
- `exportData()`: Export all data as JSON

#### Events

- Form submission for adding contacts
- Location button clicks
- Map interactions
- Modal controls

## 🐛 Troubleshooting

### Location Not Working
- Ensure HTTPS connection
- Check browser permissions
- Verify geolocation is supported

### Map Not Loading
- Check internet connection
- Verify Leaflet.js CDN is accessible
- Check browser console for errors

### Data Not Saving
- Check localStorage availability
- Verify browser supports ES6 features
- Clear browser cache if needed

## 🤝 Contributing

1. Fork the project
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

For issues and questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Ensure all prerequisites are met

## 🔮 Future Enhancements

- Real-time location sharing between contacts
- Geofencing alerts
- Location-based reminders
- Integration with mapping services
- Offline support with service workers
- Enhanced privacy controls
- Multi-language support

---

**Made with ❤️ using vanilla web technologies**
