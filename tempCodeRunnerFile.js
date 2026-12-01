document.addEventListener("DOMContentLoaded", () => {

    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");
    const results = document.getElementById("results");
    const emptyState = document.getElementById("empty-state");
    const resultCount = document.getElementById("result-count");

    // Check that the HTML elements exist
    if (!searchForm || !searchInput || !results) {
        console.error("Search elements not found. Check your HTML IDs.");
        return;
    }

    searchForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const query = searchInput.value.trim();

        // Ignore blank searches
        if (!query) {
            return;
        }

        console.log("Searching for:", query);

        // Clear previous images
        results.innerHTML = "";

        if (emptyState) {
            emptyState.style.display = "none";
        }

        if (resultCount) {
            resultCount.textContent = "Searching...";
        }

        // Create API request
        const url =
            "https://commons.wikimedia.org/w/api.php?" +
            "action=query" +
            "&generator=search" +
            "&gsrsearch=" + encodeURIComponent(query) +
            "&gsrnamespace=6" +
            "&gsrlimit=20" +
            "&prop=imageinfo" +
            "&iiprop=url" +
            "&iiurlwidth=600" +
            "&format=json" +
            "&origin=*";

        try {

            // Fetch images
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("API request failed: " + response.status);
            }

            const data = await response.json();

            console.log("API response:", data);

            const pages = Object.values(data.query?.pages || {});

            const images = pages.filter(page =>
                page.imageinfo && page.imageinfo.length > 0
            );

            // Display result count
            if (resultCount) {
                resultCount.textContent =
                    `Showing ${images.length} results for "${query}"`;
            }

            // Handle no results
            if (images.length === 0) {
                if (emptyState) {
                    emptyState.style.display = "flex";
                    emptyState.querySelector("h3").textContent =
                        "No images found.";
                    emptyState.querySelector("p").textContent =
                        "Try searching for another topic.";
                }
                return;
            }

            // Create image cards
            images.forEach(page => {

                const imageInfo = page.imageinfo[0];

                const card = document.createElement("a");
                card.className = "image-card";
                card.href = imageInfo.descriptionurl || imageInfo.url;
                card.target = "_blank";
                card.rel = "noopener noreferrer";

                const image = document.createElement("img");
                image.src = imageInfo.thumburl || imageInfo.url;
                image.alt = page.title.replace("File:", "");
                image.loading = "lazy";

                const caption = document.createElement("p");
                caption.className = "image-caption";
                caption.textContent = page.title.replace("File:", "");

                card.appendChild(image);
                card.appendChild(caption);

                results.appendChild(card);
            });

        } catch (error) {

            console.error("Search error:", error);

            if (resultCount) {
                resultCount.textContent = "Search failed. Please try again.";
            }

            if (emptyState) {
                emptyState.style.display = "flex";
                emptyState.querySelector("h3").textContent =
                    "Something went wrong.";
                emptyState.querySelector("p").textContent =
                    "Please check your connection and try again.";
            }
        }
    });

});
