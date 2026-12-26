interface InvitationTemp {
    fName: string;
    inviteLink: string;
}

export function InviteEmailTemplate({
    fName,
    inviteLink,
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
                {/* Header */}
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

                {/* Body */}
                <div style={{ padding: "36px 32px" }}>
                    <h2
                        style={{
                            color: "#111827",
                            fontSize: "23px",
                            margin: "0 0 20px",
                        }}
                    >
                        You're invited to a meeting!
                    </h2>

                    <p
                        style={{
                            color: "#374151",
                            fontSize: "15px",
                            lineHeight: "25px",
                        }}
                    >
                        Hello {fName},
                    </p>

                    <p
                        style={{
                            color: "#4b5563",
                            fontSize: "14px",
                            lineHeight: "24px",
                        }}
                    >
                        You've received an invitation to join a meeting
                        on Voiceaura. Click the button below to join the
                        conversation.
                    </p>

                    {/* CTA */}
                    <div style={{ textAlign: "center", margin: "32px 0" }}>
                        <a
                            href={inviteLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: "inline-block",
                                backgroundColor: "#2563eb",
                                color: "#ffffff",
                                padding: "15px 32px",
                                borderRadius: "8px",
                                textDecoration: "none",
                                fontSize: "15px",
                                fontWeight: "bold",
                            }}
                        >
                            Join Meeting →
                        </a>
                    </div>

                    <p
                        style={{
                            color: "#6b7280",
                            fontSize: "13px",
                            lineHeight: "22px",
                        }}
                    >
                        If the button doesn't work, copy and paste this link
                        into your browser:
                    </p>

                    <a
                        href={inviteLink}
                        style={{
                            color: "#2563eb",
                            fontSize: "12px",
                            lineHeight: "20px",
                            wordBreak: "break-all",
                        }}
                    >
                        {inviteLink}
                    </a>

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
                            If you weren't expecting this invitation, you can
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