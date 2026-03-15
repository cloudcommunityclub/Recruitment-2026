const app = document.getElementById("app");

const statusEl = document.createElement("div");
statusEl.id = "status";
statusEl.style.marginTop = "1rem";
statusEl.style.fontFamily = "sans-serif";
app.appendChild(statusEl);

const createButton = ({ id, label, onClick }) => {
  const btn = document.createElement("button");
  btn.id = id;
  btn.textContent = label;
  btn.style.padding = "10px 16px";
  btn.style.fontSize = "15px";
  btn.style.cursor = "pointer";
  btn.style.borderRadius = "6px";
  btn.style.border = "none";
  btn.style.marginTop = "1rem";
  btn.addEventListener("click", onClick);
  return btn;
};

const setStatus = (text) => {
  statusEl.textContent = text;
};

const showLoggedOut = () => {
  app.innerHTML = "";
  const title = document.createElement("h1");
  title.textContent = "Login Using Your College Email-Id";
  app.appendChild(title);

  const loginButton = createButton({
    id: "login",
    label: "Login",
    onClick: () => {
      setStatus("Starting OAuth login");
      window.location.href = "/auth/google";
    },
  });

  app.appendChild(loginButton);
  app.appendChild(statusEl);
};

const showLoggedIn = (name) => {
 
  app.innerHTML = "";

  const title = document.createElement("h1");
  title.textContent = `Welcome, ${name}`;
  app.appendChild(title);

  const submitButton = createButton({
    id: "submit",
    label: "Submit",
    onClick: async () => {
      setStatus("Submitting.....");
      try {
        const resp = await fetch("/submit", { method: "GET" });
        const data = await resp.json();
        if (data.success) {
          window.location.href = "/submitted";
          return;
        }
        setStatus(data.message || "Submission failed.");
      } catch (err) {
        setStatus("Submission failed");
        console.error(err);
      }
    },
  });

  const logoutButton = createButton({
    id: "logout",
    label: "Logout",
    onClick: async () => {
      try {
        await fetch("/logout", { method: "GET" });
      } finally {
        window.location.href = "/";
      }
    },
  });

  app.appendChild(submitButton);
  app.appendChild(logoutButton);
  app.appendChild(statusEl);
};

const init = async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const message = urlParams.get('message');
  if (message === 'already-submitted') {
    alert("You have already submitted your interest.");
    window.history.replaceState(null, null, window.location.pathname);
  }

  setStatus("Checking login status…");
  try {
    const resp = await fetch("/api/user", { method: "GET" });
    const data = await resp.json();

    if (data.loggedIn) {
      showLoggedIn(data.name);
      setStatus("You are logged in.");
      return;
    }

    showLoggedOut();
    setStatus("You are not logged in.");
  } catch (err) {
    setStatus("Unable to check login status.");
    console.error(err);
  }
};

init();