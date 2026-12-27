/* ================================
   REALM AUTH ACTION HELPER
   Use this on public pages
================================ */

window.RealmAuth = {
  apiBaseUrl: "http://localhost:5000/api/auth",

  async getCurrentUser() {
    try {
      const response = await fetch(`${this.apiBaseUrl}/me`, {
        method: "GET",
        credentials: "include"
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.user) {
        return null;
      }

      localStorage.setItem("realm_current_user", JSON.stringify(data.user));
      return data.user;
    } catch {
      return null;
    }
  },

  async requireLoginForAction(message = "Please login first to use this feature.") {
    const user = await this.getCurrentUser();

    if (user) {
      return user;
    }

    alert(message);

    const loginUrl = this.getLoginUrl();
    const currentUrl = window.location.href;

    window.location.href = `${loginUrl}?next=${encodeURIComponent(currentUrl)}`;

    return null;
  },

  getLoginUrl() {
    const currentPath = window.location.pathname.toLowerCase();

    if (currentPath.includes("/home-page/anime/")) {
      return "../../Login/login.html";
    }

    if (currentPath.includes("/home-page/manga/")) {
      return "../../Login/login.html";
    }

    if (currentPath.includes("/home-page/home/")) {
      return "../../Login/login.html";
    }

    if (currentPath.includes("/home-page/posts/")) {
      return "../../Login/login.html";
    }

    if (currentPath.includes("/home-page/threads/")) {
      return "../../Login/login.html";
    }

    return "../Login/login.html";
  }
};