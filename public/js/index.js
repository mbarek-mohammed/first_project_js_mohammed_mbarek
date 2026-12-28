
let db = [];

class Account {
    constructor(nom, email, age, password, password_confirmed) {
        this.nom = nom;
        this.email = email;
        this.age = age;
        this.password = password;
        this.password_confirmed = password_confirmed;
        this.balance = 0;
        this.loans = [];
        this.investments = [];
        this.history = [];
    }
    CheckEmail() {
        return db.some(account => account.email === this.email);
    }
    AddHistory(type, amount, details) {
        this.history.push({ type: type, amount: amount,details: details,date: new Date().toLocaleString()});
    }
    WithdrawMoney(amount) {
        if (amount <= 0) {
            alert("Amount must be greater than zero");
            return;
        }
        if (amount > this.balance) {
            alert("Insufficient balance!");
            return;
        }
        this.balance -= amount;
        this.AddHistory("Withdrawal", amount,"Money withdrawn from account");
        alert("Withdrawal successful!");
    }
   DepositMoney(amount) {
        if (amount <= 0) {
            alert("Amount must be greater than zero");
            return;
        }
        if (amount > 1000) {
            alert("You cannot deposit more than 1000 DH");
            return;
        }
        this.balance += amount;
        this.AddHistory(
            "Deposit",
            amount,
            "Money deposited into account"
        );
        alert("Deposit successful!");
    }
     TakeLoan(amount) {
        let maxLoan = this.balance * 0.20;
        if (amount <= 0) {
            alert("Invalid amount!");
            return;
        }
        if (amount > maxLoan) {
            alert("Maximum loan allowed: " + maxLoan + " DH");
            return;
        }
        this.balance += amount;
        this.loans.push({principal: amount,totalDue: amount * 1.20,installment: amount * 0.10,remaining: amount * 1.20});
        this.AddHistory( "Loan",amount,"Loan received. Total repayment: " + (amount * 1.20) + " DH");
        alert("Loan accepted!\n" + "You received: " + amount + " DH\n" +"Total repayment: " + (amount * 1.20) + " DH");
    }
     Invest(amount) {
        if (amount <= 0) {
            alert("Amount must be greater than zero");
            return;
        }
        if (amount > this.balance) {
            alert("Insufficient balance!");
            return;
        }
        this.balance -= amount;
        this.investments.push({
            principal: amount,
            target: amount * 1.20,
            installment: amount * 0.20,
            paidOut: 0
        });
        this.AddHistory(
            "Investment",
            amount,
            "Money invested"
        );
        alert( "Investment successful!\n" +"Investment: " + amount + " DH\n" +"Maximum return: " + (amount * 1.20) + " DH");
    }
      LoginUpdates() {
        this.loans.forEach(loan => {
            if (loan.remaining > 0 && this.balance > 0) {
                let payment = Math.min(
                    loan.installment,
                    loan.remaining,
                    this.balance
                );
                this.balance -= payment;
                loan.remaining -= payment;
                this.AddHistory("Loan repayment",payment,"Remaining loan: " + loan.remaining + " DH" );
            }
        });
        this.investments.forEach(investment => {
            let remaining = investment.target - investment.paidOut;
            if (remaining > 0) {
                let payment = Math.min(
                    investment.installment,
                    remaining
                );
                this.balance += payment;
                investment.paidOut += payment;
                this.AddHistory("Investment return",payment,"Total received: " + investment.paidOut + " DH");
            }
        });
    }
    History() {
        if (this.history.length === 0) {
            console.log("No transactions yet.");
            alert("No transactions yet.");
            return;
        }
        console.log("========== TRANSACTION HISTORY ==========");
        this.history.forEach((transaction, index) => {
            console.log("Transaction:", index + 1,"\nType:", transaction.type,"\nAmount:", transaction.amount, "DH","\nDetails:", transaction.details,"\nDate:", transaction.date,"\n--------------------------------");
        });
    }
}
function signing() {
    let nom = askValid("Enter your full name:", value => {
            if (value !== value.trim()) {
                return false;
            }
            if (value.replaceAll(" ", "").length < 5) {
                return false;
            }
            if (!/^[A-Z][a-z]*(?: [A-Z][a-z]*)*$/.test(value)) {
                return false;
            }
            return value;
        }, "Invalid name! Use capital letters at the beginning of each word.");
    if (nom === null) return;
    let em = askValid("Enter your email:",value => {
            if (value !== value.trim()) {
                return false;
            }
            value = value.toLowerCase();
            if (value.includes(" ")) {
                return false;
            }
            if (value.length < 10) {
                return false;
            }
            if ((value.match(/@/g) || []).length !== 1) {
                return false;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                return false;
            }
            if (db.some(account => account.email === value)) {
                return false;
            }
            return value;
        },"Invalid or already registered email!");
    if (em === null) return;
    let age = askValid("Enter your age:",value => {
        if (!/^\d{1,2}$/.test(value)) {return false;}return value;},
         "Age must contain only 1 or 2 digits.");
    if (age === null) return;
    let pas = askValid( "Enter your password:", value => {return validPassword(value) ? value : false;},"Password must contain at least 7 characters, one special character (@ # - + * /), and no spaces.");
    if (pas === null) return;
    let password_confirmed = getInput(
        "Confirm your password:"
    );
    if (password_confirmed === null) return;
    if (password_confirmed !== pas) {
        alert("Incorrect confirmation! Signup cancelled.");
        return;
    }
    let newAccount = new Account(nom,em,age, pas, password_confirmed);
    db.push(newAccount);
    newAccount.AddHistory("Account creation", 0,"Bank account created");
    alert("Account created successfully!");
    console.log("New account created:", newAccount.nom);
}
function getInput(message) {
    let value = prompt(message);
    if (value === null || value.trim().toLowerCase() === "exit") {
        return null;
    }
    return value;
}
function login() {
    let em = getInput("Enter your email:");
    if (em === null) return;
    em = em.trim().toLowerCase();
    let user = db.find(account => account.email === em);
    if (!user) {
        alert("Email does not exist!");
        return;
    }
    let pas = getInput("Enter your password:");
    if (pas === null) return;
    if (user.password !== pas) {
        alert("Incorrect password!");
        return;
    }
    user.LoginUpdates();
    alert( "Welcome " + user.nom + "\nYour balance: " + user.balance.toFixed(2) + " DH");
    console.log("Welcome:", user.nom);
    bankingServices(user);
}
function changePassword() {
    let em = getInput("Enter your registered email:");
    if (em === null) return;
    em = em.trim().toLowerCase();
    let user = db.find(
        account => account.email === em
    );
    if (!user) {
        alert("Email does not exist!");
        return;
    }
    let newPassword = askValid("Enter your new password:", value => {return validPassword(value) ? value : false;},"Password must contain at least 7 characters, a special character and no spaces.");
    if (newPassword === null) return;
    let confirmation = getInput("Confirm your new password:");
    if (confirmation === null) return;
    if (newPassword !== confirmation) {
        alert("Passwords do not match!");
        return;
    }
    user.password = newPassword;
    user.password_confirmed = confirmation;
    user.AddHistory("Password change",0,"Password changed successfully");
    alert("Password changed successfully!");
}
function validPassword(password) {
    return (password === password.trim() && !/\s/.test(password) && password.length >= 7 && /[@#\-+*/]/.test(password));
}
function askValid(message, validation, errorMessage) {
    while (true) {
        let value = getInput(message);
        if (value === null) {
            return null;
        }
        let result = validation(value);
        if (result !== false) {
            return result;
        }
        alert(errorMessage);
    }
}
function getAmount(message) {
    return askValid(message,value => {
            if (!/^\d+(\.\d{1,2})?$/.test(value)) {
                return false;
            }
            let amount = Number(value);
            if (!Number.isFinite(amount) || amount <= 0) {
                return false;
            }
            return amount;
        },"Enter a valid amount kber mn zero.");
}
function bankingServices(user) {
    let choice;
    while (true) {
        choice = prompt("========== BANK SERVICES ==========\n" +"1. Balance\n" +"2. Withdraw Money\n" +"3. Deposit Money\n" +"4. Take a Loan\n" +"5. Invest\n" +"6. History\n" +"7. Logout\n\n" +"Your choice (or type exit):");
        if (choice === null || choice.trim().toLowerCase() === "exit") {
            alert("Returning to main menu...");
            return;
        }
        if (choice === "1") {
            alert(
                "Your current balance is: " +
                user.balance.toFixed(2) + " DH"
            );
        }
        else if (choice === "2") {
            let amount = getAmount("Enter the amount to withdraw:");
            if (amount === null) continue;
            user.WithdrawMoney(amount);
        }
        else if (choice === "3") {
            let amount = getAmount("Enter the amount to deposit (maximum 1000 DH):");
            if (amount === null) continue;
            user.DepositMoney(amount);
        }
        else if (choice === "4") {
            let maxLoan = user.balance * 0.20;
            if (maxLoan <= 0) {
                alert("You cannot take a loan with zero balance.");
                continue;
            }
            let amount = getAmount("Maximum loan: " + maxLoan.toFixed(2) +" DH\nEnter the amount you want:");
            if (amount === null) continue;
            user.TakeLoan(amount);
        }
        else if (choice === "5") {
            let amount = getAmount("Your balance: " + user.balance.toFixed(2) +" DH\nEnter the amount to invest:");
            if (amount === null) continue;
            user.Invest(amount);
        }
        else if (choice === "6") {
            user.History();
        }
        else if (choice === "7") {
            alert("You have successfully logged out!");
            return;
        }
        else {
            alert("Invalid option! Please try again.");
        }
        console.log("Current balance:",user.balance.toFixed(2),"DH");
    }
}
function mainMenu() {
    let choice;
    while (true) {
        choice = prompt( "========== MAIN MENU ==========\n" +"1. Sign Up\n" +"2. Login\n" +"3. Change Password\n" +"4. exit\n\n" +"Choose an option:");
        if (choice === null) {
            alert("bslama");
            break;
        }
        choice = choice.trim().toLowerCase();
        if (choice === "exit" || choice === "4") {
            alert("Thank you for using our bank. bslama");
            break;
        }
        else if (choice === "1" || choice === "sign up") {
            signing();
        }else if (choice === "2" || choice === "login") {
            login();
        }
        else if (choice === "3" || choice === "change password") {
            changePassword();
        }
        else {
            alert("Invalid choice! Try again.");
        }
    }
}



mainMenu();







