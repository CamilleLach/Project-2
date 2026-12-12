//all the endpoints

const controllers = require('./controllers');
const mid = require('./middleware');

const router = (app) => {
    //authetication
    app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
    app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login);
    app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup);
    app.get('/logout', mid.requiresLogin, controllers.Account.logout);

    //account management
    app.get('/account', mid.requiresLogin, controllers.Account.accountPage);
    app.get('/getAccount', mid.requiresLogin, controllers.Account.getAccount);
    app.post('/changePassword', mid.requiresSecure, mid.requiresLogin, controllers.Account.changePassword);
    app.post('/togglePremium', mid.requiresLogin, controllers.Account.togglePremium);

    //app pages
    app.get('/wordGame', mid.requiresLogin, controllers.Puzzle.puzzlePage);
    app.get('/about', mid.requiresLogin, controllers.Puzzle.aboutPage);

    //custom puzzles
    app.get('/getMyPuzzles', mid.requiresLogin, controllers.Puzzle.getMyPuzzles);
    app.post('/createPuzzle', mid.requiresLogin, controllers.Puzzle.createPuzzle);
    app.post('/checkGuess', mid.requiresLogin, controllers.Puzzle.checkGuess);

    //random games
    app.get('/getGameStatus', mid.requiresLogin, controllers.Game.getGameStatus);
    app.get('/getStatistics', mid.requiresLogin, controllers.Game.getStatistics);
    app.post('/startRandomGame', mid.requiresLogin, controllers.Game.startRandomGame);
    app.post('/checkRandomGuess', mid.requiresLogin, controllers.Game.checkRandomGuess);

    //default page
    app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);

    //404 page
    app.use(controllers.Puzzle.notFoundPage);
};

module.exports = router;


