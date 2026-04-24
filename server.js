const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const PORT = 3000;
const JWT_SECRET = 'koxnokrcromxvnpp'; 

const db = {
    otps: {},      
    users: {}     
};

app.post('/auth/send-otp', (req, res) => {
    const { email } = req.body;

    if (!email) return res.status(400).json({ error: 'Email обязателен' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    db.otps[email] = {
        code: otp,
        expires: Date.now() + 300000 
    };

    if (!db.users[email]) {
        db.users[email] = { isActive: false };
    }

    console.log(`[OTP SENT] Email: ${email}, Code: ${otp}`);

    res.status(200).json({ message: 'OTP сгенерирован и сохранен' });
});

app.post('/auth/verify-otp', (req, res) => {
    const { email, otp } = req.body;

    const savedData = db.otps[email];

    if (!savedData) {
        return res.status(400).json({ error: 'Код не запрашивался' });
    }

    if (Date.now() > savedData.expires) {
        delete db.otps[email];
        return res.status(400).json({ error: 'Время жизни OTP истекло' });
    }

    if (savedData.code !== otp) {
        return res.status(400).json({ error: 'Неверный код' });
    }

    if (db.users[email]) {
        db.users[email].isActive = true;
    }

    const token = jwt.sign({ email: email }, JWT_SECRET, { expiresIn: '1d' });
    delete db.otps[email];

    res.status(200).json({
        message: 'Пользователь активирован',
        token: token
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});