// setTimeout(function () {
//     var alertElement = document.getElementById('successAlert');
//     if (alertElement) {
//         var alert = new bootstrap.Alert(alertElement);
//         alert.close();
//     }


// ====== Session Storage Helpers ======
function storeCity(cityName) {
    const existing = sessionStorage.getItem('selectedCity');
    if (existing !== cityName) {
        sessionStorage.setItem('selectedCity', cityName);
        console.log('City stored in session:', cityName);
    }
}

// select multiple cities--updated
function storeMultipleCities(cities) {
    if (Array.isArray(cities) && cities.length > 0) {
        sessionStorage.setItem('selectedCities', JSON.stringify(cities));
        console.log('Selected cities stored in session:', cities);
    }
}

function getCityFromSession() {
    return sessionStorage.getItem('selectedCity');
}

// storing multiple cities session--updated
function getMultipleCitiesFromSession() {
    return sessionStorage.getItem('selectedCities');
}

function clearStoredCity() {
    sessionStorage.removeItem('selectedCity');
    console.log('City cleared from session');
}

// clears multiple cities session--updated
function clearStoredMultipleCities() {
    sessionStorage.removeItem('selectedCities');
    console.log('Multiple cities cleared from session');
}

function storeService(serviceName) {
    const existing = sessionStorage.getItem('selectedService');
    if (existing !== serviceName) {
        sessionStorage.setItem('selectedService', serviceName);
        console.log('Service stored in session:', serviceName);
    }
}

function getServiceFromSession() {
    return sessionStorage.getItem('selectedService');
}

function clearStoredService() {
    sessionStorage.removeItem('selectedService');
    console.log('Service cleared from session');
}

function clearAllStoredData() {
    clearStoredCity();
    clearStoredMultipleCities();//added this
    clearStoredService();
}

// ====== DOM Ready Handler ======
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM fully loaded');

    // Check if we already have data in the table
    const hasExistingData = document.querySelector('#ip-table tbody tr') !== null;

    // Only auto-store and fetch if we don't have data
    if (!hasExistingData && (!getCityFromSession() || !getServiceFromSession())) {
        storeDataFromURL();
        autoStoreDataFromPage();
    }

    // Always initialize checkbox handlers
    initCheckboxHandlers();

    // ====== Form Submission Handler ======
    const form = document.getElementById('scrapeDataForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get the selected city and service
            const selectedCity = getCityFromSession();
            const selectedService = getServiceFromSession();
            
            if (!selectedCity || !selectedService) {
                alert('Please select both a city and a service first.');
                return;
            }
            
            // Set the hidden input values
            document.getElementById('formCity').value = selectedCity;
            document.getElementById('formService').value = selectedService;
            
            // Submit the form
            this.submit();
        });
    }
});

// ====== Checkbox Logic ======
function initCheckboxHandlers() {
    // Remove any existing change event listeners first
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        // Clone the checkbox to remove all event listeners
        const newCheckbox = checkbox.cloneNode(true);
        checkbox.parentNode.replaceChild(newCheckbox, checkbox);
    });

    // Add new event listeners
    document.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
        // Add a flag to track if we're already handling a request
        let isProcessing = false;
        cb.addEventListener('change', function (e) {
            // Prevent multiple submissions
            e.preventDefault();
            if (isProcessing) return;
            isProcessing = true;

            const row = this.closest('tr');
            const isChecked = this.checked;

            let requestData = new FormData();
            requestData.append('status', isChecked ? 'true' : 'false');

            let city = null;
            const cityElement = row.querySelector('td[data-label="City"]');
            if (cityElement) {
                city = cityElement.textContent.trim();
                console.log('City found in row:', city);
                storeCity(city); // Optional
            } else {
                city = getCityFromSession();
                if (city) {
                    console.log('Using city from session:', city);
                } else {
                    console.warn('City not found in row or session!');
                }
            }

            if (city) {
                requestData.append('city', city);
            } else {
                console.error('City is missing — request may fail.');
            }

            // Get service from multiple strategies
            let service = detectService(row, this);
            if (service) {
                requestData.append('service', service);
                storeService(service);
            } else {
                console.error('Service not found!');
            }

            // Debug output
            console.log('Sending data to server:', Object.fromEntries(requestData.entries()));

            // Send to server
            fetch('/justdial_data', {
                method: 'POST',
                body: requestData,
                headers: {
                    'Accept': 'application/json'
                }
            })
                .then(response => {
                    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                    const contentType = response.headers.get('content-type');
                    if (contentType && contentType.includes('application/json')) {
                        return response.json();
                    } else {
                        return response.text(); // fallback
                    }
                })
                .then(data => {
                    console.log('Success response:', data);
                    if (data.redirect) {
                        window.location.href = data.redirect;
                    } else if (data.message) {
                        console.log('Message from server:', data.message);
                    }
                })
                .catch(error => {
                    console.error('Fetch error:', error);
                    // Optional: show user-friendly error message
                })
                .finally(() => {
                    // Reset the flag when the request is complete
                    isProcessing = false;
                });
        });
    });
}

// ====== Service Detection Logic ======
function detectService(row, checkbox) {
    let service = null;

    // 1. Table cell with data-label
    const serviceElement = row.querySelector('td[data-label="Service"]');
    if (serviceElement) {
        service = serviceElement.textContent.trim();
    }

    // 2. data-service attribute
    if (!service) {
        service = checkbox.getAttribute('data-service');
    }


    if (!service) {
        service = checkbox.getAttribute('data-service-id') || checkbox.getAttribute('data-service-name');
    }


    if (!service) {
        const secondCol = row.querySelector('td:nth-child(2)');
        if (secondCol) {
            const text = secondCol.textContent.trim();
            if (text) service = text;
        }
    }

    if (!service) {
        const allCells = row.querySelectorAll('td');
        allCells.forEach((cell) => {
            const cellText = cell.textContent.trim().toLowerCase();
            if (
                cellText &&
                !cell.querySelector('input[type="checkbox"]') &&
                !['mumbai', 'delhi', 'bangalore'].includes(cellText)
            ) {
                service = cell.textContent.trim();
            }
        });
    }

    // 6. URL parameter
    if (!service) {
        const urlParams = new URLSearchParams(window.location.search);
        service = urlParams.get('service') || urlParams.get('category');
    }

    // 7. Page title or heading
    if (!service) {
        const heading = document.querySelector('h1, h2, .service-title, .category-title');
        if (heading) {
            service = heading.textContent.trim();
        }
    }

    return service;
}

// ====== URL Parameter Handling ======
function storeDataFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const city = urlParams.get('city');
    const service = urlParams.get('service') || urlParams.get('category');

    if (city) storeCity(decodeURIComponent(city));
    if (service) storeService(decodeURIComponent(service));
}

// ====== Auto Detect from Page Content ======
function autoStoreDataFromPage() {
    // City
    const cityEl = document.querySelector('h1[data-city], .city-title, #city-name') ||
        document.querySelector('meta[name="city"]') ||
        document.querySelector('input[name="city"][type="hidden"]');
    let city = cityEl?.textContent?.trim() || cityEl?.getAttribute?.('content') || cityEl?.value;
    if (city && !getCityFromSession()) {
        console.log('Auto-detected city:', city);
        storeCity(city);
    }
    // Service
    const serviceEl = document.querySelector('h1[data-service], .service-title, #service-name, .category-title') ||
        document.querySelector('meta[name="service"], meta[name="category"]') ||
        document.querySelector('input[name="service"][type="hidden"], input[name="category"][type="hidden"]');
    let service = serviceEl?.textContent?.trim() || serviceEl?.getAttribute?.('content') || serviceEl?.value;
    if (service && !getServiceFromSession()) {
        console.log('Auto-detected service:', service);
        storeService(service);
    }
}
