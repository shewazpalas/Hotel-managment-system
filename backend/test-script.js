const jwt = require("jsonwebtoken");
require("dotenv").config();

const token = jwt.sign({ id: 1, email: "test@test.com", role: "ADMIN" }, process.env.JWT_SECRET, { expiresIn: '1h' });

fetch("http://localhost:3001/rooms", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
    },
    body: JSON.stringify({
        roomNumber: "101",
        type: "single",
        price: 100
    })
}).then(res => res.json()).then(console.log).catch(console.error);
