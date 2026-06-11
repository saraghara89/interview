const reservation = getReservation();

function getReservation() {
  try {
    return JSON.parse(localStorage.getItem("selectedReservation"));
  } catch {
    return null;
  }
}

function saveReservation(data) {
  localStorage.setItem("selectedReservation", JSON.stringify(data));
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value ?? "-";
}

function showMessage(text, className = "success-message") {
  const message = document.getElementById("message");
  if (message) {
    message.textContent = text;
    message.className = className;
  }
}

function requireReservation() {
  if (!reservation && !document.getElementById("checkoutForm")) {
    window.location.href = "reservation.html";
  }
}

requireReservation();

if (reservation) {
  setText("guestName", reservation.guestName);
  setText("dates", reservation.dates);
  setText("room", reservation.room);
  setText("roomNumber", reservation.roomNumber);
  setText("guests", reservation.guests);
  setText("view", reservation.view);
  setText("cards", `${reservation.cards} card(s)`);
  setText("payment", reservation.payment);
  setText("statusBadge", reservation.status || "Confirmed");
  setText("amountDue", `$${reservation.balance || 0}`);
  setText("cardRoom", `Room ${reservation.roomNumber}`);
  setText("cardGuest", reservation.guestName);

  const balanceText = document.getElementById("balanceText");
  if (balanceText) {
    balanceText.textContent = reservation.balance > 0
      ? `Outstanding balance: $${reservation.balance}`
      : "No outstanding balance.";
  }

  const paymentBadge = document.getElementById("paymentBadge");
  if (paymentBadge) {
    paymentBadge.textContent = reservation.balance > 0 ? "Payment Required" : "Paid";
    paymentBadge.classList.toggle("warning-indicator", reservation.balance > 0);
  }

  const paymentAction = document.getElementById("paymentAction");
  if (paymentAction && Number(reservation.balance) <= 0) {
    paymentAction.style.display = "none";
  }

  const cardText = document.getElementById("cardText");
  if (cardText) {
    cardText.textContent = `Printing ${reservation.cards} room access card(s) for room ${reservation.roomNumber}, ${reservation.floor}.`;
  }

  const hotelNote = document.getElementById("hotelNote");
  if (hotelNote) {
    hotelNote.textContent = `Dear ${reservation.guestName}, your room is ${reservation.roomNumber} on the ${reservation.floor}. View: ${reservation.view}.`;
  }
}

const editForm = document.getElementById("editForm");
if (editForm && reservation) {
  const guestNameInput = document.getElementById("guestNameInput");
  const phoneInput = document.getElementById("phoneInput");
  const idInput = document.getElementById("idInput");
  const emailInput = document.getElementById("emailInput");

  guestNameInput.value = reservation.guestName || "";
  phoneInput.value = reservation.phone || "";
  idInput.value = reservation.idNumber || "";
  emailInput.value = reservation.email || "";

  editForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!guestNameInput.value.trim() || !phoneInput.value.trim() || !idInput.value.trim() || !emailInput.value.trim()) {
      showMessage("Please fill in all fields.", "error-message");
      return;
    }

    const updatedReservation = {
      ...reservation,
      guestName: guestNameInput.value.trim(),
      phone: phoneInput.value.trim(),
      idNumber: idInput.value.trim(),
      email: emailInput.value.trim().toLowerCase()
    };

    saveReservation(updatedReservation);
    showMessage("Details updated successfully.", "success-message");
    setTimeout(() => window.location.href = "summary.html", 700);
  });
}

const paymentForm = document.getElementById("paymentForm");
if (paymentForm && reservation) {
  paymentForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const cardNumber = document.getElementById("cardNumber").value.replace(/\s/g, "");
    const cvv = document.getElementById("cvv").value.trim();
    const expiry = document.getElementById("expiry").value.trim();
    const cardName = document.getElementById("cardName").value.trim();

    if (!/^\d{13,19}$/.test(cardNumber)) {
      showMessage("Please enter a valid card number.", "error-message");
      return;
    }

    if (!/^\d{3,4}$/.test(cvv)) {
      showMessage("Please enter a valid CVV.", "error-message");
      return;
    }

    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      showMessage("Please enter expiry date as MM/YY.", "error-message");
      return;
    }

    if (!cardName) {
      showMessage("Please enter the cardholder name.", "error-message");
      return;
    }

    const paidReservation = {
      ...reservation,
      payment: "Paid",
      balance: 0
    };

    saveReservation(paidReservation);
    showMessage("Payment confirmed successfully.", "success-message");
    setTimeout(() => window.location.href = "summary.html", 800);
  });
}

const checkoutForm = document.getElementById("checkoutForm");
if (checkoutForm) {
  checkoutForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const checkoutCode = document.getElementById("checkoutCode").value.trim().toUpperCase();
    const returnedCards = Number(document.getElementById("returnedCards").value);

    if (!checkoutCode || !returnedCards) {
      showMessage("Please enter reservation code and number of returned cards.", "error-message");
      return;
    }

    try {
      const response = await fetch("reservations.json");
      const reservations = await response.json();
      const checkoutReservation = reservations.find(item => item.code === checkoutCode);

      if (!checkoutReservation) {
        showMessage("Reservation not found.", "error-message");
        return;
      }

      if (returnedCards < Number(checkoutReservation.cards)) {
        showMessage(`Please return all ${checkoutReservation.cards} room card(s).`, "error-message");
        return;
      }

      showMessage("Checking cards...", "success-message");
      setTimeout(() => window.location.href = "checkout-complete.html", 1100);
    } catch {
      showMessage("Unable to verify cards. Please use Live Server or GitHub Pages.", "error-message");
    }
  });
}
