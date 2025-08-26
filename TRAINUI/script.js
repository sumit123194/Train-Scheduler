// Configuration
const API_BASE_URL = 'http://localhost:8080';

// Station codes for autocomplete
const stationCodes = ['NDLS', 'BCT', 'HWH', 'CSMT', 'MAS', 'SBC', 'PUNE', 'AGC'];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

/**
 * Initialize the application
 */
function initializeApp() {
    setupEventListeners();
    addDatalist();
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    const searchForm = document.getElementById('searchForm');
    searchForm.addEventListener('submit', handleFormSubmit);
}

/**
 * Handle form submission
 */
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const sourceCode = document.getElementById('sourceCode').value.trim().toUpperCase();
    const destinationCode = document.getElementById('destinationCode').value.trim().toUpperCase();
    
    if (!sourceCode || !destinationCode) {
        showError('Please enter both source and destination station codes.');
        return;
    }
    
    if (sourceCode === destinationCode) {
        showError('Source and destination cannot be the same.');
        return;
    }
    
    await searchTrains(sourceCode, destinationCode);
}

/**
 * Search for trains using the API
 */
async function searchTrains(sourceCode, destinationCode) {
    const loadingDiv = document.getElementById('loadingDiv');
    const resultsDiv = document.getElementById('resultsDiv');
    const errorDiv = document.getElementById('errorDiv');
    const searchBtn = document.getElementById('searchBtn');
    
    // Show loading state
    showLoadingState(true);
    clearResults();
    hideError();
    
    try {
        const response = await fetch(
            `${API_BASE_URL}/search/by-code?sourceCode=${encodeURIComponent(sourceCode)}&destinationCode=${encodeURIComponent(destinationCode)}`
        );
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const trains = await response.json();
        displayResults(trains, sourceCode, destinationCode);
        
    } catch (error) {
        console.error('Error fetching trains:', error);
        showError('Failed to fetch train data. Please check if the API server is running and try again.');
    } finally {
        showLoadingState(false);
    }
}

/**
 * Display search results
 */
function displayResults(trains, sourceCode, destinationCode) {
    const resultsDiv = document.getElementById('resultsDiv');
    
    if (!trains || trains.length === 0) {
        resultsDiv.innerHTML = createNoResultsHTML(sourceCode, destinationCode);
        return;
    }
    
    const trainCards = trains.map((train, index) => {
        return createTrainCardHTML(train, index);
    }).join('');
    
    resultsDiv.innerHTML = trainCards;
}

/**
 * Create HTML for train card
 */
function createTrainCardHTML(train, index) {
    const duration = calculateDuration(train.departureTime, train.arrivalTime);
    
    return `
        <div class="train-card" style="animation-delay: ${index * 0.1}s">
            <div class="train-header">
                <h3 class="train-name">${train.train.trainName}</h3>
                <span class="train-number">${train.train.trainNumber}</span>
            </div>
            
            <div class="route-info">
                <div class="station">
                    <div class="station-name">${train.sourse.stationName}</div>
                    <div class="station-code">${train.sourse.stationCode}</div>
                    <div class="time">${formatTime(train.departureTime)}</div>
                </div>
                
                <div class="route-line"></div>
                
                <div class="station">
                    <div class="station-name">${train.destination.stationName}</div>
                    <div class="station-code">${train.destination.stationCode}</div>
                    <div class="time">${formatTime(train.arrivalTime)}</div>
                </div>
            </div>
            
            <div class="duration">
                Duration: ${duration}
            </div>
        </div>
    `;
}

/**
 * Create HTML for no results message
 */
function createNoResultsHTML(sourceCode, destinationCode) {
    return `
        <div class="no-results">
            <div class="no-results-icon">🔍</div>
            <h3>No trains found</h3>
            <p>No trains available from ${sourceCode} to ${destinationCode}</p>
        </div>
    `;
}

/**
 * Calculate duration between departure and arrival times
 */
function calculateDuration(departureTime, arrivalTime) {
    const [depHour, depMin] = departureTime.split(':').map(Number);
    const [arrHour, arrMin] = arrivalTime.split(':').map(Number);
    
    let depMinutes = depHour * 60 + depMin;
    let arrMinutes = arrHour * 60 + arrMin;
    
    // Handle next day arrival
    if (arrMinutes < depMinutes) {
        arrMinutes += 24 * 60;
    }
    
    const durationMinutes = arrMinutes - depMinutes;
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;
    
    return `${hours}h ${minutes}m`;
}

/**
 * Format time from 24-hour to 12-hour format
 */
function formatTime(time) {
    const [hour, minute] = time.split(':');
    const hour12 = hour % 12 || 12;
    const ampm = hour < 12 ? 'AM' : 'PM';
    return `${hour12}:${minute} ${ampm}`;
}

/**
 * Show loading state
 */
function showLoadingState(isLoading) {
    const loadingDiv = document.getElementById('loadingDiv');
    const searchBtn = document.getElementById('searchBtn');
    
    if (isLoading) {
        loadingDiv.style.display = 'block';
        searchBtn.disabled = true;
        searchBtn.textContent = 'Searching...';
    } else {
        loadingDiv.style.display = 'none';
        searchBtn.disabled = false;
        searchBtn.textContent = 'Search Trains';
    }
}

/**
 * Clear search results
 */
function clearResults() {
    const resultsDiv = document.getElementById('resultsDiv');
    resultsDiv.innerHTML = '';
}

/**
 * Show error message
 */
function showError(message) {
    const errorDiv = document.getElementById('errorDiv');
    errorDiv.innerHTML = `<div class="error-message">${message}</div>`;
    errorDiv.style.display = 'block';
    
    // Hide error after 5 seconds
    setTimeout(() => {
        hideError();
    }, 5000);
}

/**
 * Hide error message
 */
function hideError() {
    const errorDiv = document.getElementById('errorDiv');
    errorDiv.style.display = 'none';
}

/**
 * Add datalist for station code autocomplete
 */
function addDatalist() {
    const datalist = document.createElement('datalist');
    datalist.id = 'stationCodes';
    
    stationCodes.forEach(code => {
        const option = document.createElement('option');
        option.value = code;
        datalist.appendChild(option);
    });
    
    document.body.appendChild(datalist);
    
    // Attach datalist to input fields
    document.getElementById('sourceCode').setAttribute('list', 'stationCodes');
    document.getElementById('destinationCode').setAttribute('list', 'stationCodes');
}