//react components for the account page. change password and premium status

const helper = require('./helper.js');
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');

//handles password changes
const handlePasswordChange = (e) => {
    e.preventDefault();
    helper.hideError();

    const currentPass = e.target.querySelector('#currentPass').value;
    const newPass = e.target.querySelector('#newPass').value;
    const newPass2 = e.target.querySelector('#newPass2').value;
    const form = e.target;

    document.getElementById('successMessage').textContent = '';

    if (!currentPass || !newPass || !newPass2) {
        helper.handleError('All fields are required!');
        return false;
    }

    if (newPass !== newPass2) {
        helper.handleError('New passwords do not match!');
        return false;
    }

    helper.sendPost('/changePassword', {
        currentPass,
        newPass,
        newPass2,
    }, (data) => {
        if (data.message) {
            document.getElementById('successMessage').textContent = data.message;
            form.reset();
        }
    });

    return false;
};

//displays the password change form
const PasswordChangeForm = () => {
    return (
        <form
            onSubmit={handlePasswordChange}
            className="mainForm"
        >
            <h3>Change Password</h3>

            <label htmlFor="currentPass">Current Password:</label>
            <input id="currentPass" type="password" />

            <label htmlFor="newPass">New Password:</label>
            <input id="newPass" type="password" />

            <label htmlFor="newPass2">Confirm Password:</label>
            <input id="newPass2" type="password" />

            <input
                className="formSubmit"
                type="submit"
                value="Change Password"
            />

            <p id="successMessage"></p>
        </form>
    );
};

//display and manage premium account status
const PremiumAccount = () => {
    const [isPremium, setIsPremium] = useState(false);
    const [message, setMessage] = useState('');

    //retrieve current status
    useEffect(() => {
        const loadAccount = async () => {
            try {
                const response = await fetch('/getAccount');
                const data = await response.json();

                if (!response.ok) {
                    setMessage(data.error);
                    return;
                }

                setIsPremium(data.account.isPremium);
            } catch (err) {
                setMessage('Unable to load account information.');
            }
        };

        loadAccount();
    }, []);

    //switch between free and premium
    const togglePremium = () => {
        helper.sendPost('/togglePremium', {}, (data) => {
            if (data.account) {
                setIsPremium(data.account.isPremium);
                setMessage(data.message);
            }
        });
    };

    return (
        <section className="premiumAccount">
            <h2>Membership</h2>

            <p>
                Current Membership:
                <strong> {isPremium ? 'Premium' : 'Free'}</strong>
            </p>

            <h3>Free Membership</h3>
            <p>Play up to five random puzzles per day.</p>

            <h3>Premium Membership - $2.99/month</h3>
            <p>Play unlimited random puzzles.</p>

            <button type="button" onClick={togglePremium}>
                {isPremium ? 'Switch to Free' : 'Upgrade to Premium'}
            </button>

            <p>This is a demonstration. No payment is required.</p>
            <p>{message}</p>
        </section>
    );
};
//displays account setting
const AccountPage = () => {
    return (
        <div className="accountPage">
            <h1>My Account</h1>
            <PremiumAccount />
            <PasswordChangeForm />
        </div>
    );
};

//render account page
const init = () => {
    const root = createRoot(document.getElementById('content'));
    root.render(<AccountPage />);
};

window.onload = init;