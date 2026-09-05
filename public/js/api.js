/**
 * VoiceVerSign – API client (Offline mode)
 *
 * This version works without a backend by mocking all API endpoints
 * and storing data in localStorage.
 */

const ApiClient = (() => {
    let _baseUrl = ""; // Kept for compatibility but not used

    function getBaseUrl() {
        return _baseUrl;
    }

    /** Set the backend base URL (kept for compatibility). */
    function setBaseUrl(url) {
        _baseUrl = url.replace(/\/+$/, "");
    }

    function getToken() {
        return localStorage.getItem("authToken") || null;
    }

    function setToken(token) {
        if (token) localStorage.setItem("authToken", token);
        else localStorage.removeItem("authToken");
    }

    function clearToken() {
        localStorage.removeItem("authToken");
    }

    function isLoggedIn() {
        return !!getToken();
    }

    // Helper to generate mock user data
    function generateMockUser() {
        const name = localStorage.getItem("userName") || "Demo User";
        const email = localStorage.getItem("userEmail") || "demo@example.com";
        const userType = localStorage.getItem("userType") || "hearing";

        return {
            id: "mock-user-id",
            name,
            email,
            userType,
            avatar: null
        };
    }

    // Helper to generate mock auth response
    function generateMockAuthResponse(user) {
        const token = "mock-jwt-token-" + Math.random().toString(36).substr(2, 9);
        return {
            token,
            user
        };
    }

    async function request(path, options = {}) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 300));

        // Handle offline mode - mock all API endpoints
        if (path.startsWith("/api/auth/")) {
            return handleAuthEndpoints(path, options);
        } else if (path.startsWith("/api/admin/")) {
            return handleAdminEndpoints(path, options);
        } else if (path.startsWith("/api/chats/")) {
            return handleChatsEndpoints(path, options);
        } else if (path.startsWith("/api/preferences")) {
            return handlePreferencesEndpoints(path, options);
        } else if (path.startsWith("/api/input/")) {
            return handleDeviceEndpoints(path, options);
        } else if (path.startsWith("/api/pipeline/")) {
            return handlePipelineEndpoints(path, options);
        } else {
            // For unknown endpoints, return empty success response
            return { success: true };
        }
    }

    /* ── Auth Endpoints ── */
    function handleAuthEndpoints(path, options) {
        if (path === "/api/auth/login" && options.method === "POST") {
            const body = JSON.parse(options.body);
            // Simple mock validation
            if (body.email && body.password) {
                // Store user info
                localStorage.setItem("userEmail", body.email);
                localStorage.setItem("userName", body.email.split('@')[0]);
                localStorage.setItem("userType", "hearing"); // default

                const user = generateMockUser();
                return generateMockAuthResponse(user);
            }
            throw new Error("Invalid email or password");
        }

        if (path === "/api/auth/signup" && options.method === "POST") {
            const body = JSON.parse(options.body);
            if (body.email && body.password && body.firstName && body.lastName) {
                // Store user info
                localStorage.setItem("userEmail", body.email);
                localStorage.setItem("userName", `${body.firstName} ${body.lastName}`);
                localStorage.setItem("userType", body.userType || "hearing");
                localStorage.setItem("firstName", body.firstName);
                localStorage.setItem("lastName", body.lastName);

                const user = generateMockUser();
                return generateMockAuthResponse(user);
            }
            throw new Error("Invalid signup data");
        }

        if (path === "/api/auth/forgot-password" && options.method === "POST") {
            // Always return success for security (don't reveal if email exists)
            return { message: "If this email is registered, a reset link has been sent." };
        }

        if (path === "/api/auth/dev-auto-login" && options.method === "POST") {
            // Mock dev auto-login
            const user = {
                id: "admin-user-id",
                name: "Administrator",
                email: "admin@example.com",
                userType: "admin",
                avatar: null
            };
            localStorage.setItem("userEmail", user.email);
            localStorage.setItem("userName", user.name);
            localStorage.setItem("userType", user.userType);
            return generateMockAuthResponse(user);
        }

        if (path === "/api/auth/dev-mode-status") {
            return { devMode: true }; // Always show dev panel in offline mode
        }

        if (path === "/api/auth/me" && options.method === "GET") {
            if (isLoggedIn()) {
                return { user: generateMockUser() };
            }
            throw new Error("Not authenticated");
        }

        throw new Error(`Auth endpoint not implemented: ${path}`);
    }

    /* ── Admin Endpoints ── */
    function handleAdminEndpoints(path, options) {
        if (path === "/api/admin/stats" && options.method === "GET") {
            return {
                usersTotal: 1542,
                chatsTotal: 8930,
                usersByType: {
                    hearing: 820,
                    deaf: 512,
                    admin: 10
                }
            };
        }

        if (path === "/api/admin/users" && options.method === "GET") {
            // Return mock users list
            return [
                {
                    id: "1",
                    name: "Administrator",
                    email: "admin@example.com",
                    userType: "admin",
                    createdAt: "2026-08-01T10:00:00Z"
                },
                {
                    id: "2",
                    name: "Demo User",
                    email: "demo@example.com",
                    userType: "hearing",
                    createdAt: "2026-08-15T14:30:00Z"
                }
            ];
        }

        if (path.startsWith("/api/admin/users/") && options.method === "DELETE") {
            // Mock delete user
            return { success: true };
        }

        if (path === "/api/admin/users" && options.method === "POST") {
            // Mock create user
            const body = JSON.parse(options.body);
            return {
                id: "new-user-id",
                ...body,
                createdAt: new Date().toISOString()
            };
        }

        throw new Error(`Admin endpoint not implemented: ${path}`);
    }

    /* ── Chats Endpoints ── */
    function handleChatsEndpoints(path, options) {
        if (path === "/api/chats" && options.method === "GET") {
            // Return chats from localStorage or empty array
            const chatsJson = localStorage.getItem("mockChats") || "[]";
            return { chats: JSON.parse(chatsJson) };
        }

        if (path === "/api/chats" && options.method === "POST") {
            const body = JSON.parse(options.body);
            const newChat = {
                id: "chat-" + Date.now(),
                title: body.title,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            // Store in localStorage
            const chats = JSON.parse(localStorage.getItem("mockChats") || "[]");
            chats.push(newChat);
            localStorage.setItem("mockChats", JSON.stringify(chats));

            return { chat: newChat };
        }

        if (path.startsWith("/api/chats/") && path.endsWith("/messages") && options.method === "GET") {
            const chatId = path.split("/")[2];
            const messagesJson = localStorage.getItem(`mockMessages-${chatId}`) || "[]";
            return { messages: JSON.parse(messagesJson) };
        }

        if (path.startsWith("/api/chats/") && path.endsWith("/messages") && options.method === "POST") {
            const chatId = path.split("/")[2];
            const body = JSON.parse(options.body);

            const newMessage = {
                id: "msg-" + Date.now(),
                chatId,
                content: body.content,
                role: "user",
                createdAt: new Date().toISOString()
            };

            // Store message
            const messages = JSON.parse(localStorage.getItem(`mockMessages-${chatId}`) || "[]");
            messages.push(newMessage);
            localStorage.setItem(`mockMessages-${chatId}`, JSON.stringify(messages));

            // Generate mock AI response
            const aiResponse = {
                id: "msg-ai-" + Date.now(),
                chatId,
                content: `This is a mock AI response to: "${body.content}"`,
                role: "assistant",
                createdAt: new Date().toISOString()
            };

            messages.push(aiResponse);
            localStorage.setItem(`mockMessages-${chatId}`, JSON.stringify(messages));

            return { assistantMessage: aiResponse };
        }

        if (path.startsWith("/api/chats/") && path.endsWith("/pin") && options.method === "PATCH") {
            // Mock toggle pin
            return { chat: { pinned: true } };
        }

        if (path.startsWith("/api/chats/") && options.method === "DELETE") {
            // Mock delete chat
            return { success: true };
        }

        throw new Error(`Chats endpoint not implemented: ${path}`);
    }

    /* ── Preferences Endpoints ── */
    function handlePreferencesEndpoints(path, options) {
        if (path === "/api/preferences" && options.method === "GET") {
            const prefsJson = localStorage.getItem("mockPreferences") || "{}";
            return JSON.parse(prefsJson);
        }

        if (path === "/api/preferences" && options.method === "PUT") {
            const body = JSON.parse(options.body);
            localStorage.setItem("mockPreferences", JSON.stringify(body.data || {}));
            return { success: true };
        }

        throw new Error(`Preferences endpoint not implemented: ${path}`);
    }

    /* ── Device Endpoints ── */
    function handleDeviceEndpoints(path, options) {
        if (path.startsWith("/api/input/") && options.method === "POST") {
            const deviceType = path.split("/")[2];
            const body = JSON.parse(options.body);
            const active = body.active;

            // Store device state
            localStorage.setItem(`device-${deviceType}`, active);

            return { active };
        }

        throw new Error(`Device endpoint not implemented: ${path}`);
    }

    /* ── Pipeline Endpoints ── */
    function handlePipelineEndpoints(path, options) {
        if (path === "/api/pipeline/status" && options.method === "GET") {
            return {
                flows: {
                    sign_to_voice: {
                        ready: true,
                        vision: { ready: true, message: "MediaPipe ready" }
                    },
                    voice_to_sign: {
                        ready: true,
                        transcription: { ready: true, message: "Whisper ready" },
                        rendering: { ready: true, message: "Stable Diffusion ready" }
                    }
                }
            };
        }

        if (path === "/api/pipeline/sign-to-voice/recognize" && options.method === "POST") {
            // Mock sign recognition - return random sign
            const signs = ["Hello", "Yes", "No", "Please", "Sorry", "Thank you", "Help", "Water"];
            const randomSign = signs[Math.floor(Math.random() * signs.length)];

            return {
                text: randomSign,
                confidence: 0.85 + Math.random() * 0.1, // 0.85-0.95
                handsDetected: 1,
                message: `Recognized: ${randomSign}`
            };
        }

        if (path === "/api/pipeline/sign-to-voice/speak" && options.method === "POST") {
            // Mock sign to speech
            const body = JSON.parse(options.body);
            return {
                ready: true,
                message: `Speaking: ${body.text || "Hello"}`,
                audioBase64: "", // Empty as we'll use browser TTS
                audioMimeType: "audio/wav"
            };
        }

        if (path === "/api/pipeline/voice-to-sign/transcribe" && options.method === "POST") {
            // Mock voice transcription
            return {
                text: "This is a mock transcription of your speech",
                message: "Transcription completed (mock)"
            };
        }

        if (path === "/api/pipeline/voice-to-sign/render" && options.method === "POST") {
            // Mock voice to sign rendering
            const body = JSON.parse(options.body);
            return {
                imageUrl: "", // No actual image, will use placeholder
                message: `Rendering sign for: "${body.text || "Hello"}" (mock)`
            };
        }

        throw new Error(`Pipeline endpoint not implemented: ${path}`);
    }

    return {
        getBaseUrl,
        setBaseUrl,
        getToken,
        setToken,
        clearToken,
        isLoggedIn,
        request,
        login,
        signup,
        forgotPassword,
        devAutoLogin,
        devModeStatus,
        getMe,
        getAdminStats,
        getAdminUsers,
        deleteAdminUser,
        createAdminUser,
        getChats,
        createChat,
        deleteChat,
        togglePinChat,
        getMessages,
        sendMessage,
        getPreferences,
        savePreferences,
        toggleDevice,
        pipelineStatus,
        pipelineSignRecognize,
        pipelineSignSpeak,
        pipelineVoiceTranscribe,
        pipelineVoiceRender
    };
})();