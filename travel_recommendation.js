async function searchRecommendations() {
    const query = document.getElementById("searchInput").value.trim().toLowerCase();
    const resultDiv = document.getElementById("results");
    const timeDiv = document.getElementById("timeDisplay");
    // Show loading state
    resultDiv.innerHTML = '<div class="spinner" aria-label="Loading results" role="status"></div>';
    if (timeDiv) timeDiv.textContent = ""; // clear time display

    if (!query) {
        resultDiv.innerHTML = "<p>Please enter a keyword like <b>beach</b>, <b>temple</b>, or a <b>country name</b>.</p>";
        return;
    }

    try {
        // Fetch your JSON data
    const response = await fetch("travel_recommendation_api.json");
    const data = await response.json();
    console.log("API data loaded:", data);

    let results = [];
    let isCountryMatch = false;
    let matchedCountryName = "";

        // --- 1️⃣ If user searches for 'beach' ---
        if (query.includes("beach")) {
            results = data.beaches;

        // --- 2️⃣ If user searches for 'temple' ---
        } else if (query.includes("temple")) {
            results = data.temples;

        // --- 3️⃣ If user searches for a country name (like japan, brazil, australia) ---
        } else {
            // convert all country names to lowercase and match
            const countryMatch = data.countries.find(
                c => c.name.toLowerCase().includes(query)
            );

            if (countryMatch) {
                // store all the cities of that country as results
                results = countryMatch.cities;
                isCountryMatch = true;
                matchedCountryName = countryMatch.name;
            }
        }

        // --- 4️⃣ Display results ---
        if (results.length > 0) {
            // If a country was matched, optionally show the local time (Task 10 - optional)
            if (isCountryMatch && timeDiv) {
                const tzMap = {
                    "japan": "Asia/Tokyo",
                    "australia": "Australia/Sydney",
                    "brazil": "America/Sao_Paulo"
                };
                const key = matchedCountryName.toLowerCase();
                const tz = tzMap[key];
                if (tz) {
                    const options = { timeZone: tz, hour12: true, hour: 'numeric', minute: 'numeric', second: 'numeric' };
                    const localTime = new Date().toLocaleTimeString('en-US', options);
                    timeDiv.textContent = `Current time in ${matchedCountryName}: ${localTime}`;
                } else {
                    timeDiv.textContent = "";
                }
            }

            // Clear loading spinner and render results in a grid
            resultDiv.innerHTML = "";

            results.forEach(place => {
                const imgUrl = (place.imageUrl && !place.imageUrl.startsWith('enter_your_image'))
                    ? place.imageUrl
                    : `https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=400&fit=crop`;

                resultDiv.innerHTML += `
                    <div class="result-card">
                        <img src="${imgUrl}" alt="${place.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=400&fit=crop'">
                        <h3>${place.name}</h3>
                        <p>${place.description}</p>
                    </div>
                `;
            });
        } else {
            resultDiv.innerHTML = `<p>No recommendations found for "<b>${query}</b>". Try beach, temple, or a known country.</p>`;
            if (timeDiv) timeDiv.textContent = "";
        }

    } catch (error) {
        console.error("Error fetching data:", error);
        resultDiv.innerHTML = "<p>Error loading data. Please check your JSON file.</p>";
    }
}

// Function to clear both input and results
function clearResults() {
    document.getElementById("searchInput").value = "";
    document.getElementById("results").innerHTML = "";
    const timeDiv = document.getElementById("timeDisplay");
    if (timeDiv) timeDiv.textContent = "";
}
