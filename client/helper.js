//reusable functions
const handleError = (message) => {
    document.getElementById('errorMessage').textContent = message;
    document.getElementById('messageBox').classList.remove('hidden');
};

const hideError = () => {
    document.getElementById('messageBox').classList.add('hidden');
};

//sends a post request and returns the response and its data
const postJSON = async (url, body = {}) => {
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    const data = await response.json();

    return { response, data };
};

//handles post requests for login and account pages
const sendPost = async (url, data, handler) => {
    const { data: result } = await postJSON(url, data);

    hideError();

    if (result.redirect) {
        window.location = result.redirect;
    }

    if (result.error) {
        handleError(result.error);
    }

    if (handler) {
        handler(result);
    }
};

//makes a word uppercase and removes surrounding whitespace
const normalizeWord = (word) => word.trim().toUpperCase();

//checks whether a word contains exactly five letters
const isValidWord = (word) => {
    return typeof word === 'string'
        && /^[A-Za-z]{5}$/.test(word.trim());
};

module.exports = {
    handleError,
    hideError,
    sendPost,
    postJSON,
    normalizeWord,
    isValidWord,
};
