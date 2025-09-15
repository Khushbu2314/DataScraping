async function processAndSubmitForm(event, button) {
    event.preventDefault();

    const form = button.closest("form");
    if (!form) {
        console.error("No parent form found!");
        return;
    }

    try {
        if (form.checkValidity()) {
            const reCaptchaToken = await grecaptcha.execute("6Lf4b68qAAAAAC-7ubJT6SZQtzOkheapS0gR4wMb", { action: "submit" });

            const input = document.createElement("input");
            input.type = "hidden"; // Hidden field for reCAPTCHA response
            input.name = "g-recaptcha-response"; // Name should match the backend key
            input.value = reCaptchaToken;
            form.append(input);

            if (form.hasAttribute("action")) {
                const loader = form.querySelector(".loader");
                if (loader) {
                    loader.style.display = "block";
                }
                form.submit();
            } else if (form.onsubmit) {
                form.onsubmit(form);
            }
        } else {
            form.reportValidity();
        }
    } catch (error) {
        console.error("An error occurred", error);
    }
}

function addReCaptchaError() {
    const errorDiv = document.querySelector("#recaptcha-error");
    errorDiv.innerHTML = `
                <div class="alert alert-warning alert-dismissible fade show" role="alert" id="autoDismissAlert">
                    <strong>ReCaptcha!</strong> ReCaptcha Validation Failed
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>`;
    errorDiv.style.display = "block";
    setTimeout(function () {
        let alertElement = document.getElementById("autoDismissAlert");
        if (alertElement) {
            let bsAlert = new bootstrap.Alert(alertElement);
            bsAlert.close();
        }
    }, 5000);
}

function addLimitErrorAlert(loggedIn) {
    const errorDiv = document.querySelector("#userlimit-error");
    errorDiv.innerHTML = `
                <div class="alert alert-danger alert-dismissible fade show" role="alert" id="autoDismissAlert">
                    <strong>User Limit Exceeded!</strong> ${loggedIn ? "Upgrade Plan" : "Kindly Login"}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>`;
    errorDiv.style.display = "block";

    setTimeout(function () {
        let alertElement = document.getElementById("autoDismissAlert");
        if (alertElement) {
            let bsAlert = new bootstrap.Alert(alertElement);
            bsAlert.close();
        }
    }, 5000);
}

function addActionAlert(message) {
    const actions = document.querySelector("#actions");
    actions.innerHTML = `
                <div class="alert alert-success alert-dismissible fade show" role="alert" id="autoDismissAlert">
                    ${message}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>`;
    actions.style.display = "block";

    setTimeout(function () {
        let alertElement = document.getElementById("autoDismissAlert");
        if (alertElement) {
            let bsAlert = new bootstrap.Alert(alertElement);
            bsAlert.close();
        }
    }, 5000);
}
