document.addEventListener("DOMContentLoaded", () => {
    class PriorityQueue { 
        constructor() {
            this.items = []; 
        }

        enqueue(row, price) {
            const newItem = { row, price };
            let added = false;
            for (let i = 0; i < this.items.length; i++) {
                if (price < this.items[i].price) { 
                    this.items.splice(i, 0, newItem); 
                    added = true; 
                    break;
                }
            }
            if (!added) {  
                this.items.push(newItem); 
            }
        }

        dequeue() {
            return this.items.shift();
        }

        isEmpty() {
            return this.items.length === 0; 
        }

        getPrices() {
            return this.items.map(item => item.price); 
        }
    }

    const seats = Array(8).fill().map(() => Array(8).fill(0)); 
    const seatMap = document.getElementById('seat-map');
    const selectedSeatsText = document.getElementById('selected-seats');
    const totalPriceText = document.getElementById('total-price');
    const cancelTicketsButton = document.getElementById('cancel-tickets');
    const eventSelect = document.getElementById('event');
    const quantityInput = document.getElementById('quantity');
    const proceedButton = document.getElementById('proceed');
    const seatSelectionDiv = document.querySelector('.seat-selection');
    const bookingModeSelect = document.getElementById('criteria');
    const bookTicketsButton = document.getElementById('book-tickets');
    const homeButton = document.getElementById('home-button');
    const dashboardButton = document.getElementById('dashboard-button');
    let bookedSeats = JSON.parse(localStorage.getItem('bookedSeats')) || []; 
    
    let selectedSeats = [];
    let totalPrice = 0; 
    let seatLimit = 0;
    const seatPrices = new PriorityQueue(); 

    seatPrices.enqueue(0, 210);  
    seatPrices.enqueue(1, 250);
    seatPrices.enqueue(2, 300);
    seatPrices.enqueue(3, 350);
    seatPrices.enqueue(4, 400);
    seatPrices.enqueue(5, 420);
    seatPrices.enqueue(6, 475);
    seatPrices.enqueue(7, 500);

    function displaySeats() {
        seatMap.innerHTML = '';
        for (let row = 0; row < seats.length; row++) {
            const rowDiv = document.createElement('div');
            rowDiv.classList.add('seat-row');

            const rowPrice = seatPrices.items[row]?.price;  
            const priceLabel = document.createElement('div'); 
            priceLabel.innerText = `Row ${row + 1} Price: Rs ${rowPrice}`; 
            priceLabel.style.marginRight = '10px'; 

            for (let col = 0; col < seats[row].length; col++) { 
                const seat = document.createElement('div'); 
                seat.classList.add('seat'); 
                seat.dataset.row = row;
                seat.dataset.col = col; 
                seat.innerText = `${row + 1}-${col + 1}`; 

                if (seats[row][col] === 1 || bookedSeats.includes(seat.innerText)) { 
                    seat.classList.add('booked');  
                } 
                rowDiv.appendChild(seat); 
            }

            seatMap.appendChild(priceLabel); 
            seatMap.appendChild(rowDiv); 
        }
    }

    function updateSelectedSeats() {
        selectedSeatsText.innerText = selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'; 
        totalPriceText.innerText = `Rs ${totalPrice}`; 
    }

    proceedButton.addEventListener('click', () => {
        const event = eventSelect.value;
        const quantity = parseInt(quantityInput.value);
    
        if (!event || quantity <= 0) {
            alert('Please select a valid event and number of tickets.'); 
            return;
        }
    
        seatLimit = quantity;
        selectedSeats = [];
        totalPrice = 0;
        const criteria = bookingModeSelect.value;
        let booked = false;
    
    
        for (let i = 0; i < seatPrices.items.length && !booked; i++) { 
            const row = seatPrices.items[i]?.row;
    
            if (row === undefined) {
                console.error(`Row information is missing for seatPrices.items[${i}].`);
                continue;
            }

    
            if (criteria === "Group booking") {
                for (let j = 0; j <= seats[row].length - quantity; j++) { 
                    const seatGroup = seats[row].slice(j, j + quantity);
                    if (seatGroup.every(seat => seat === 0) && seatGroup.every((_, idx) => !bookedSeats.includes(`${row + 1}-${j + idx + 1}`))) { 
                        for (let k = j; k < j + quantity; k++) { 
                            seats[row][k] = 1; 
                            selectedSeats.push(`${row + 1}-${k + 1}`);
                            totalPrice += seatPrices.items[i]?.price || 0; 
                        }
                        booked = true;
                        break;
                    }
                }
            } else if (criteria === "None") {
                let bookedCount = 0;
                for (let j = 0; j < seats[row].length && bookedCount < quantity; j++) { 
                    if (seats[row][j] === 0 && !bookedSeats.includes(`${row + 1}-${j + 1}`)) {
                        seats[row][j] = 1;
                        selectedSeats.push(`${row + 1}-${j + 1}`);
                        totalPrice += seatPrices.items[i]?.price || 0;
                        bookedCount++; 
                    }
                }
                if (bookedCount === quantity) booked = true; 
            }
        }
    
        if (!booked) {
            alert("Unable to fulfill the booking criteria with the current seating arrangement.");
        } else {
            const updatedBookedSeats = [...bookedSeats, ...selectedSeats]; 
            localStorage.setItem('bookedSeats', JSON.stringify(updatedBookedSeats));
            
            updateSelectedSeats();
            alert("Seats booked successfully!");
        }
    
        seatSelectionDiv.style.display = 'block';
        displaySeats();
    });


    if (cancelTicketsButton) {
        cancelTicketsButton.addEventListener('click', () => {
            if (bookedSeats.length === 0) {
                alert('No booked tickets to cancel.');
                return;
            }
    
            let cancelSeat = prompt(`Enter the seat number you want to cancel (e.g., '1-2'): \nBooked Seats: ${bookedSeats.join(', ')}`);
            
            if (cancelSeat && bookedSeats.includes(cancelSeat)) {
                bookedSeats = bookedSeats.filter(seat => seat !== cancelSeat);
                localStorage.setItem('bookedSeats', JSON.stringify(bookedSeats));

                const [row, col] = cancelSeat.split('-').map(Number); 
                if (seats[row - 1]) { 
                }
                selectedSeats = selectedSeats.filter(seat => seat !== cancelSeat); 
                totalPrice = 0; 

                selectedSeats = [];

                
                const cancellationData = {
                    event: eventSelect.value,
                    seat: cancelSeat,
                    cancellationTime: new Date().toLocaleString()
                };

                
                const cancellations = JSON.parse(localStorage.getItem('cancellations')) || [];
                cancellations.push(cancellationData); 
                localStorage.setItem('cancellations', JSON.stringify(cancellations)); 

                updateSelectedSeats(); 
                displaySeats(); 
            } else {
                alert('Invalid seat number or seat not booked.');
            }
        });
    }

    bookTicketsButton.addEventListener('click', function () { 
        const event = document.getElementById('event').value;
        const seatsSelected = selectedSeats.join(', '); 
        const totalPriceValue = totalPrice; 

        localStorage.setItem('selectedEvent', event);
        localStorage.setItem('selectedSeats', seatsSelected);
        localStorage.setItem('totalPrice', totalPriceValue);

        localStorage.setItem('bookedSeats', JSON.stringify([...bookedSeats, ...selectedSeats])); 

        window.location.href = 'payment.html';
    });

    homeButton.addEventListener('click', () => {
        window.location.href = "index.html"; 
    });

    dashboardButton.addEventListener('click', () => {
        window.location.href = "dashboard.html";
    });

    const ticketList = document.getElementById('ticket-list');
    bookedSeats = JSON.parse(localStorage.getItem('bookedSeats')) || [];
    const selectedEvent = localStorage.getItem('selectedEvent');
    const totalPriceValue = localStorage.getItem('totalPrice');
    const bookingDate = new Date().toLocaleString(); 

    if (bookedSeats.length === 0) {
        ticketList.innerHTML = '<p>No booked tickets available.</p>';
        return;
    }

    bookedSeats.forEach(seat => {
        const qrCode = createQRCode(seat);
        const ticketDiv = document.createElement('div');
        ticketDiv.classList.add('ticket');

        ticketDiv.innerHTML = `<h3>Event: ${selectedEvent}</h3>
                               <p>Seat Number: ${seat}</p>
                               <p>Price: Rs ${totalPriceValue}</p>
                               <p>Booking Date: ${bookingDate}</p>
                               ${qrCode}`;

        ticketList.appendChild(ticketDiv);
    });

    displaySeats(); 

function createQRCode(seat) {
    return `<img src="https://api.qrserver.com/v1/create-qr-code/?data=${seat}&size=100x100" alt="QR Code for ${seat}"/>`; 
}
});
