//handling account creation, login, logout password changes and premium membership


const models = require('../models');
const Account = models.Account;

const loginPage = (req, res) => {
    return res.render('login');
};

//account settings
const accountPage = (req, res) => {
    return res.render('account');
};


const logout = (req, res) => {
    req.session.destroy();
    return res.redirect('/');
};


const login = (req, res) => {
    const username = `${req.body.username || ''}`;
    const pass = `${req.body.pass || ''}`;

    if (!username || !pass) {
        return res.status(400).json({
            error: 'All fields are required!',
        });
    }

    return Account.authenticate(username, pass, (err, account) => {
        if (err || !account) {
            return res.status(401).json({
                error: 'Wrong username or password!',
            });
        }
        req.session.account = Account.toAPI(account);
        return res.json({ redirect: '/wordGame' });
    });
};

const signup = async (req, res) => {
    const username = `${req.body.username || ''}`;
    const pass = `${req.body.pass || ''}`;
    const pass2 = `${req.body.pass2 || ''}`;

    if (!username || !pass || !pass2) {
        return res.status(400).json({
            error: 'All fields are required!',
        });
    }

    if (pass !== pass2) {
        return res.status(400).json({
            error: 'Passwords do not match!',
        });
    }

    try {
        const hash = await Account.generateHash(pass);
        const newAccount = new Account({ username, password: hash });
        await newAccount.save();

        req.session.account = Account.toAPI(newAccount);

        return res.json({ redirect: '/wordGame' });

    } catch (err) {
        console.log(err);

        if (err.code === 11000) {
            return res.status(400).json({
                error: 'Username already in use!',
            });
        }
        if (err.name === 'ValidationError') {
            return res.status(400).json({
                error: 'Invalid username!',
            });
        }

        return res.status(500).json({
            error: 'An error occurred!',
        });
    }

};

//validates password change and updates it
const changePassword = async (req, res) => {
    const currentPass = `${req.body.currentPass || ''}`;
    const newPass = `${req.body.newPass || ''}`;
    const newPass2 = `${req.body.newPass2 || ''}`;

    if (!currentPass || !newPass || !newPass2) {
        return res.status(400).json({
            error: 'All fields are required!',
        });
    }

    //passwords don't match
    if (newPass !== newPass2) {
        return res.status(400).json({
            error: 'New passwords do not match!',
        });
    }

    //if the new password is the same as the old one
    if (currentPass === newPass) {
        return res.status(400).json({
            error: 'New password must be different!',
        });
    }

    try {
        const success = await Account.changePassword(
            req.session.account._id,
            currentPass,
            newPass
        );

        //wrong password
        if (!success) {
            return res.status(401).json({
                error: 'Current password is incorrect!',
            });
        }
        //success
        return res.status(200).json({
            message: 'Password changed successfully!',
        });

    } catch (err) {
        console.log(err);

        return res.status(500).json({
            error: 'An error occurred!',
        });
    }
};
//get the users account information
const getAccount = async (req, res) => {
    try {
        const account = await Account.findById(req.session.account._id).exec();

        if (!account) {
            return res.status(404).json({
                error: 'Account not found!',
            });
        }

        return res.status(200).json({
            account: Account.toAPI(account),
        });

    } catch (err) {
        console.log(err);

        return res.status(500).json({
            error: 'An error occurred!',
        });
    }
};
//switches an account between regular and premium
const togglePremium = async (req, res) => {
    try {
        const account = await Account.findById(req.session.account._id).exec();

        if (!account) {
            return res.status(404).json({
                error: 'Account not found!',
            });
        }

        account.isPremium = !account.isPremium; //just reverses the bool
        await account.save();

        req.session.account = Account.toAPI(account);

        return res.status(200).json({
            message: 'Account updated successfully!',
            account: Account.toAPI(account),
        });

    } catch (err) {
        console.log(err);

        return res.status(500).json({
            error: 'An error occurred!',
        });
    }
};

module.exports = {
    loginPage,
    login,
    logout,
    signup,
    accountPage,
    changePassword,
    getAccount,
    togglePremium,
};