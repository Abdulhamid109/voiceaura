interface InvitationTemp {
    email: string;
    reason:string;
    OTP:string
}

export function AuthEmailTemplate({
    email,
    reason,
    OTP
}: InvitationTemp) {
    return (
        <div
            style={{
                margin: 0,
                padding: "40px 16px",
                backgroundColor: "#f4f6fa",
                fontFamily: "Arial, Helvetica, sans-serif",
            }}
        >
            <div
                style={{
                    maxWidth: "560px",
                    margin: "0 auto",
                    backgroundColor: "#ffffff",
                    borderRadius: "14px",
                    overflow: "hidden",
                    border: "1px solid #e5e7eb",
                }}
            >
                <div
                    style={{
                        backgroundColor: "#111827",
                        padding: "28px 32px",
                        textAlign: "center",
                    }}
                >
                    <h1
                        style={{
                            color: "#ffffff",
                            fontSize: "27px",
                            fontWeight: "700",
                            margin: 0,
                            letterSpacing: "-0.5px",
                        }}
                    >
                        Voiceaura
                    </h1>
                    <p
                        style={{
                            color: "#93c5fd",
                            fontSize: "11px",
                            letterSpacing: "2px",
                            margin: "8px 0 0",
                            textTransform: "uppercase",
                        }}
                    >
                        One World. One Conversation.
                    </p>
                </div>

                <div style={{ padding: "36px 32px" }}>
                    <h2
                        style={{
                            color: "#111827",
                            fontSize: "23px",
                            margin: "0 0 20px",
                        }}
                    >
                        {
                            reason==="signup"?"Your VoiceAura Signup Code":"Your VoiceAura verification code"
                        }
                    </h2>

                    <p
                        style={{
                            color: "#374151",
                            fontSize: "15px",
                            lineHeight: "25px",
                        }}
                    >
                        Hello {email},
                    </p>

                    <p
                        style={{
                            color: "#4b5563",
                            fontSize: "14px",
                            lineHeight: "24px",
                        }}
                    >
                        Your one-time password is :
                    </p>

                    
                    <p
                        style={{
                            color: "#111827",
                            fontSize: "23px",
                            lineHeight: "22px",
                            letterSpacing: "4px"
                        }}
                    >
                        {OTP}
                    </p>

                    

                    <div
                        style={{
                            borderTop: "1px solid #e5e7eb",
                            marginTop: "30px",
                            paddingTop: "20px",
                        }}
                    >
                        <p
                            style={{
                                color: "#6b7280",
                                fontSize: "12px",
                                lineHeight: "20px",
                                margin: 0,
                            }}
                        >
                            If you weren't expecting this, you can
                            safely ignore this email.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div
                    style={{
                        backgroundColor: "#f9fafb",
                        padding: "20px",
                        textAlign: "center",
                        borderTop: "1px solid #e5e7eb",
                    }}
                >
                    <p
                        style={{
                            color: "#6b7280",
                            fontSize: "12px",
                            margin: "0 0 6px",
                        }}
                    >
                        Powered by Voiceaura
                    </p>
                    <p
                        style={{
                            color: "#9ca3af",
                            fontSize: "11px",
                            margin: 0,
                        }}
                    >
                        One World. One Conversation.
                    </p>
                </div>
            </div>
        </div>
    );
}