const YANGCHENG_SESSION_KEY = "yang-cheng-session-v2";

const CoupleApi = (() => {
  function apiBase() {
    return String(window.YANGCHENG_CONFIG?.apiBase || "").replace(/\/$/, "");
  }

  function session() {
    try {
      return JSON.parse(localStorage.getItem(YANGCHENG_SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function saveSession(value) {
    if (!value) {
      localStorage.removeItem(YANGCHENG_SESSION_KEY);
      return;
    }
    localStorage.setItem(YANGCHENG_SESSION_KEY, JSON.stringify(value));
  }

  async function request(path, options = {}) {
    const base = apiBase();
    if (!base) {
      throw new Error("短信与双人同步服务尚未配置");
    }
    const active = session();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let response;
    try {
      response = await fetch(`${base}${path}`, {
        ...options,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...(active?.token ? { Authorization: `Bearer ${active.token}` } : {}),
          ...(options.headers || {}),
        },
      });
    } catch (error) {
      if (error?.name === "AbortError") {
        throw new Error("短信服务响应超时，请检查网络后重试");
      }
      throw new Error("无法连接云端服务，请检查手机网络后重试");
    } finally {
      clearTimeout(timeout);
    }
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.message || payload.error || "服务请求失败");
    }
    return payload;
  }

  return {
    isConfigured: () => Boolean(apiBase()),
    session,
    saveSession,
    sendCode(phone) {
      return request("/auth/send-code", {
        method: "POST",
        body: JSON.stringify({ phone }),
      });
    },
    verifyCode(phone, code) {
      return request("/auth/verify-code", {
        method: "POST",
        body: JSON.stringify({ phone, code }),
      });
    },
    createSpace(profile, inviteCode) {
      return request("/spaces", {
        method: "POST",
        body: JSON.stringify({ profile, inviteCode }),
      });
    },
    joinSpace(inviteCode) {
      return request("/spaces/join", {
        method: "POST",
        body: JSON.stringify({ inviteCode }),
      });
    },
    leaveSpace() {
      return request("/spaces/leave", {
        method: "POST",
        body: JSON.stringify({}),
      });
    },
    getSpace() {
      return request("/spaces/current");
    },
    updateSpace(space) {
      return request("/spaces/current", {
        method: "PATCH",
        body: JSON.stringify(space),
      });
    },
    async uploadMedia(blob, kind, name = "") {
      const base = apiBase();
      if (!base) throw new Error("媒体服务尚未配置");
      const active = session();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45000);
      let response;
      try {
        response = await fetch(`${base}/media`, {
          method: "POST",
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${active?.token || ""}`,
            "Content-Type": blob.type || "application/octet-stream",
            "X-Media-Kind": kind,
            "X-File-Name": encodeURIComponent(name || "media"),
          },
          body: blob,
        });
      } catch (error) {
        if (error?.name === "AbortError") {
          throw new Error("照片上传超时，本地照片已保留");
        }
        throw new Error("照片上传失败，本地照片已保留");
      } finally {
        clearTimeout(timeout);
      }
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.message || "媒体上传失败");
      }
      return {
        ...payload,
        url: `${base}/media/${payload.id}`,
      };
    },
  };
})();
