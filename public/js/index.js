

class Account {
    constructor(nom, email, age, password, password_confirmed) {
        this.nom = nom;
        this.email = email;
        this.age = age;
        this.password = password;
        this.password_confirmed = password_confirmed;
        this.balance = 0;
    }

    CheckEmail() {
        return db.some(account => account.email === this.email);
    }
}

let db = [];


function signing() {

    let nom = prompt("Enter your full name:");

    if (nom === null || nom !== nom.trim()) {
        alert("Name makhasoch ybda ola ysali with spaces");
        return;
    }

    if (nom.replaceAll(" ", "").length < 5) {
        alert("Name must contain at least 5 characters");
        return;
    }

    if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(nom)) {
        alert("Name must contain only letters and single spaces");
        return;
    }

    if (!nom.split(" ").every(word =>
        word[0] === word[0].toUpperCase() &&
        word.slice(1) === word.slice(1).toLowerCase()
    )) {
        alert("Each word must start with a capital letter");
        return;
    }

    let em = prompt("Enter your email:");

    if (em === null || em !== em.trim()) {
        alert("Email must not start or end with spaces");
        return;
    }

    em = em.toLowerCase();

    if (em.includes(" ")) {
        alert("Email must not contain spaces");
        return;
    }

    if (em.replaceAll(" ", "").length < 10) {
        alert("Email must contain at least 10 characters");
        return;
    }

    if ((em.match(/@/g) || []).length !== 1) {
        alert("Email must contain exactly one @");
        return;
    }

    if (db.some(account => account.email === em)) {
        alert("This email already exists");
        return;
    }

    let age = prompt("Enter your age:");

    if (age === null || !/^\d{1,2}$/.test(age)) {
        alert("Age must contain only 1 or 2 digits");
        return;
    }

    let pas = prompt("Enter your password:");

    if (pas === null || pas !== pas.trim()) {
        alert("Password must not start or end with spaces");
        return;
    }

    if (pas.includes(" ")) {
        alert("Password must not contain spaces");
        return;
    }

    if (pas.length < 7) {
        alert("Password must contain at least 7 characters");
        return;
    }

    if (!/[@#\-+*/]/.test(pas)) {
        alert("Password must contain at least one special character");
        return;
    }

    let password_confirmed = prompt("Confirm your password:");

    if (password_confirmed !== pas) {
        alert("Passwords do not match! Signup cancelled.");
        return;
    }

    let newAccount = new Account(
        nom,
        em,
        age,
        pas,
        password_confirmed
    );

    db.push(newAccount);

    alert("Account created successfully!");

    console.log("Database:", db);
}





function mainMenu() {

    let choice;

    do {
        choice = prompt(
            "===== MAIN MENU =====\n" +
            "1. Sign Up\n" +
            "2. logging in\n" +
            "3. changing the password\n" +
            "4. exit\n\n" +
            "Choose an option:"
        );

        if (choice === null ) {
            continue;
        }

        if (choice === "1" || choice.toLowerCase() === "sign up") {
            signing();
        }

        else if (choice === "2" || choice.toLowerCase() === "login") {
            login();
        }

        else if (choice === "3" || choice.toLowerCase() === "exit") {
            alert("Goodbye!");
            break;
        }

        else {
            alert("Invalid option!");
        }

    } while (true);
}

mainMenu();












