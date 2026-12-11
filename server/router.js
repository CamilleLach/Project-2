
const controllers = require('./controllers');
const mid = require('./middleware');

//added about page
const router = (app) => {
    app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
    app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login);

    app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup);

    app.get('/logout', mid.requiresLogin, controllers.Account.logout);

    app.get('/wordGame', mid.requiresLogin, controllers.Puzzle.puzzlePage);
    app.get('/about', mid.requiresLogin, controllers.Puzzle.aboutPage);

    //puzzle
    app.post('/createPuzzle', mid.requiresLogin, controllers.Puzzle.createPuzzle);
    app.get('/getMyPuzzles', mid.requiresLogin, controllers.Puzzle.getMyPuzzles);
    app.post('/checkGuess', mid.requiresLogin, controllers.Puzzle.checkGuess);
    //random game
    app.post('/startRandomGame', mid.requiresLogin, controllers.Game.startRandomGame);
    app.post('/checkRandomGuess', mid.requiresLogin, controllers.Game.checkRandomGuess);

    app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
    
    app.get('/account', mid.requiresLogin, controllers.Account.accountPage);
    app.post('/changePassword', mid.requiresSecure, mid.requiresLogin, controllers.Account.changePassword);

    app.get('/getAccount', mid.requiresLogin, controllers.Account.getAccount);
    app.post('/togglePremium', mid.requiresLogin, controllers.Account.togglePremium);
    app.get('/getGameStatus', mid.requiresLogin, controllers.Game.getGameStatus);

    app.use(controllers.Puzzle.notFoundPage);
};

module.exports = router;


