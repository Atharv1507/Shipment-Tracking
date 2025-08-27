const apiKey = '';//put your api key here
const DetailUrl = "https://api.trackingmore.com/v4/trackings/create";
const CourierCodeApi = "https://api.trackingmore.com/v4/couriers/detect"
let TrackingId = null;
const container = document.getElementById('container');

document.getElementById('GetCred').addEventListener('submit', async function (event) {
    event.preventDefault();
    container.innerHTML = "<h2>Tracking....</h2>";
    // Your Credentials object

    const Credentials = {
        TrackingNo: document.getElementById("trackingid").value,
        CourierCode: document.getElementById("CourierCode").value,
    };

    // --- YOUR WORKING AUTO-DETECTION LOGIC ---
    if (!Credentials.CourierCode) {
        console.log("Courier code empty, attempting to detect...");
        let requestBody = { "tracking_number": Credentials.TrackingNo };
        try {
            const response = await fetch(CourierCodeApi, {
                method: 'POST',
                headers: { 'Tracking-Api-Key': apiKey, 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });
            const data = await response.json();
            if (data.meta.code === 200 && data.data.length > 0) {
                Credentials.CourierCode = data.data[0].courier_code;
                console.log("Successfully detected courier:", Credentials.CourierCode);
            } else {
                console.error("Could not detect courier:", data.meta.message);
                return; // Stop if detection fails
            }
        } catch (error) {
            console.error('Failed to fetch courier:', error);
            return;
        }
    }

    // --- COMBINED LOGIC TO CREATE OR GET TRACKING ---
    if (Credentials.CourierCode && Credentials.TrackingNo) {
        const requestBody = {
            "tracking_number": Credentials.TrackingNo,
            "courier_code": Credentials.CourierCode
        };

        try {
            // to CREATE the tracking number
            const createResponse = await fetch(DetailUrl, {
                method: 'POST',
                headers: { 'Tracking-Api-Key': apiKey, 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });
            const data = await createResponse.json();
            console.log("This is the final", data)
            TrackingId = data.data.id;
            const package_details = {
                order_number: data.data.order_number || "N/A",
                delivery_status: data.data.delivery_status || "Unknown",
                delivery_update: data.data.latest_event || "No updates yet",
                destination_city: data.data.destination_city || "-",
                destination_country: data.data.destination_country || "-",
                origin_city: data.data.origin_city || "-",
                origin_country: data.data.origin_country || "-"
            };
            //Display Logic
            function displayProducts() {
                const container = document.getElementById('container');
                container.innerHTML = ''; // Clear previous content
                container.innerHTML += `
                    <div class="product-card">
                        <h3>Order Number:${package_details.order_number}</h3>
                        <p>Status: ${package_details.delivery_status}</p>
                        <p>Status Update: ${package_details.delivery_update}</p>
                        <p>Destination City: ${package_details.destination_city}</p>
                        <p>Destination Country: ${package_details.destination_country}</p>
                        <p>Origin City: ${package_details.origin_city}</p>
                        <p>Origin Country: ${package_details.origin_country}</p>
                        <p>Status: ${package_details.delivery_status}</p>
                    </div>
                `;
            }
            async function DeleteEntry(TrackingId) {
                const url = `https://api.trackingmore.com/v4/trackings/delete/${TrackingId}`;
                console.log(url);
                const options = {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'Tracking-Api-Key': apiKey
                    }
                };

                try {
                    const response = await fetch(url, options);
                    const data = await response.json();
                } catch (error) {
                    console.error(error);
                }
            }

            displayProducts()
            DeleteEntry(TrackingId)

        } catch (error) {
            console.error('Failed to fetch:', error);
        }


    }
});