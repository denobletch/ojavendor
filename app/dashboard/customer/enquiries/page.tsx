
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CustomerSidebar from "../customerSidebar";
import styles from "./enquiries.module.css";
import CustomerTopbar from "../customerTopbar";

type Message = {
  id: string;
  sender: "customer" | "vendor";
  text?: string;
  time: string;
  type: "text" | "voice";
  audioUrl?: string;
};

type Enquiry = {
  id: string;
  vendorName: string;
  vendorInitials: string;
  service: string;
  status: "OPEN" | "CLOSED";
  lastMessage: string;
  time: string;
  messages: Message[];
};

type ApiMessage = {
  id: string;
  senderId: string;
  type: "TEXT" | "VOICE";
  content?: string | null;
  transcript?: string | null;
  createdAt: string;
};

type ApiEnquiry = {
  id: string;
  status: "OPEN" | "CLOSED";
  serviceName?: string | null;
  lastMessage?: string | null;
  updatedAt?: string;
  createdAt?: string;
  vendorProfile?: {
    id: string;
    businessName: string;
    location?: string | null;
    user?: {
      fullName?: string;
    };
  };
  messages?: ApiMessage[];
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function formatTime(dateValue?: string) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  const today = new Date();

  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}

function mapApiEnquiry(
  item: ApiEnquiry,
  currentUserId: string
): Enquiry {
  const vendorName =
    item.vendorProfile?.businessName || "Business";

  const messages: Message[] = (item.messages || []).map(
    (message) => ({
      id: message.id,
      sender:
        message.senderId === currentUserId
          ? "customer"
          : "vendor",
      text:
        message.type === "VOICE"
          ? message.transcript || "Voice note"
          : message.content || "",
      time: formatTime(message.createdAt),
      type:
        message.type === "VOICE"
          ? "voice"
          : "text",
    })
  );

  const lastMessage =
    item.lastMessage ||
    (messages.length
      ? messages[messages.length - 1].text || "Voice note"
      : "New service enquiry");

  return {
    id: item.id,
    vendorName,
    vendorInitials: getInitials(vendorName),
    service: item.serviceName || "General enquiry",
    status: item.status,
    lastMessage,
    time: formatTime(item.updatedAt || item.createdAt),
    messages,
  };
}

export default function CustomerEnquiriesPage() {
  const searchParams = useSearchParams();

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [message, setMessage] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const [error, setError] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");

  const selectedEnquiry = enquiries.find(
    (item) => item.id === selectedId
  );

  /*
   * LOAD CUSTOMER ENQUIRIES
   */

  const loadEnquiries = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/enquiries", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load enquiries."
        );
      }

      const userId = result.currentUserId || "";

      setCurrentUserId(userId);

      const loadedEnquiries: Enquiry[] = (
        result.enquiries || []
      ).map((item: ApiEnquiry) =>
        mapApiEnquiry(item, userId)
      );

      setEnquiries(loadedEnquiries);

      const conversationId =
        searchParams.get("conversation");

      setSelectedId((currentId) => {
        if (
          conversationId &&
          loadedEnquiries.some(
            (item) => item.id === conversationId
          )
        ) {
          return conversationId;
        }

        if (
          currentId &&
          loadedEnquiries.some(
            (item) => item.id === currentId
          )
        ) {
          return currentId;
        }

        return loadedEnquiries[0]?.id || "";
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load enquiries."
      );
    } finally {
      setIsLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  /*
   * SEND TEXT MESSAGE
   */

  const handleSendMessage = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || !selectedEnquiry || isSending) {
      return;
    }

    if (selectedEnquiry.status !== "OPEN") {
      return;
    }

    try {
      setIsSending(true);
      setError("");

      const response = await fetch(
        `/api/enquiries/${selectedEnquiry.id}/messages`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: trimmedMessage,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Message could not be sent."
        );
      }

      setMessage("");

      await loadEnquiries();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Message could not be sent."
      );
    } finally {
      setIsSending(false);
    }
  };

  /*
   * SEND MESSAGE WITH ENTER
   */

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  /*
   * LOADING STATE
   */

  if (isLoading) {
    return (
      <div className={styles.page}>
        <CustomerSidebar />

        <main className={styles.main}>
          <div className={styles.loadingState}>
            <div className={styles.loadingSpinner} />

            <p>Loading enquiries...</p>
          </div>
        </main>
      </div>
    );
  }

  /*
   * MAIN PAGE
   */

  return (
    <div className={styles.page}>
      <CustomerSidebar />

      <main className={styles.main}>
        {/* SHARED CUSTOMER TOP BAR */}
<CustomerTopbar />

        {/* PAGE CONTENT */}

        <section className={styles.content}>
          {/* HEADING */}

          <div className={styles.pageHeading}>
            <div>
              <h1>Enquiries</h1>

              <p>
                Ask questions and keep provider responses in one
                place.
              </p>
            </div>
          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <div
              role="alert"
              style={{
                padding: "12px 16px",
                marginBottom: "16px",
                background: "#fff0ed",
                border: "1px solid #f2c6bd",
                color: "#a33d2c",
                fontSize: "13px",
              }}
            >
              {error}
            </div>
          )}

          {/* EMPTY STATE */}

          {enquiries.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                ♙
              </div>

              <h2>No enquiries yet</h2>

              <p>
                When you request a service or start a conversation
                with a business, your conversations will appear
                here.
              </p>

              <Link
                href="/dashboard/customer/services"
                className={styles.findServiceButton}
              >
                Find a service
              </Link>
            </div>
          ) : (
            /* CHAT AREA */

            <div className={styles.enquiryLayout}>
              {/* LEFT CONVERSATION LIST */}

              <aside className={styles.conversationList}>
                {enquiries.map((enquiry) => (
                  <button
                    key={enquiry.id}
                    type="button"
                    className={`${styles.conversationItem} ${
                      enquiry.id === selectedId
                        ? styles.conversationActive
                        : ""
                    }`}
                    onClick={() => {
                      setSelectedId(enquiry.id);
                      setError("");
                    }}
                  >
                    <div className={styles.conversationTop}>
                      <strong>
                        {enquiry.vendorName}
                      </strong>

                      <span>{enquiry.time}</span>
                    </div>

                    <div className={styles.conversationService}>
                      {enquiry.service}
                    </div>

                    <div className={styles.conversationBottom}>
                      <p>{enquiry.lastMessage}</p>

                      <span
                        className={
                          enquiry.status === "OPEN"
                            ? styles.openBadge
                            : styles.closedBadge
                        }
                      >
                        {enquiry.status === "OPEN"
                          ? "Open"
                          : "Closed"}
                      </span>
                    </div>
                  </button>
                ))}
              </aside>

              {/* RIGHT CHAT */}

              {selectedEnquiry ? (
                <section className={styles.chatPanel}>
                  {/* CHAT HEADER */}

                  <div className={styles.chatHeader}>
                    <div className={styles.vendorHeader}>
                      <div className={styles.vendorAvatar}>
                        {selectedEnquiry.vendorInitials}
                      </div>

                      <div>
                        <h2>
                          {selectedEnquiry.vendorName}
                        </h2>

                        <p>{selectedEnquiry.service}</p>
                      </div>
                    </div>

                    <span className={styles.chatStatus}>
                      {selectedEnquiry.status}
                    </span>
                  </div>

                  {/* MESSAGES */}

                  <div className={styles.messages}>
                    {selectedEnquiry.messages.length === 0 ? (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "35px 15px",
                          color: "#888",
                          fontSize: "13px",
                        }}
                      >
                        <p>
                          Your conversation with{" "}
                          {selectedEnquiry.vendorName} starts here.
                        </p>

                        <p>
                          Send a message to discuss your service
                          request.
                        </p>
                      </div>
                    ) : (
                      selectedEnquiry.messages.map((item) => (
                        <div
                          key={item.id}
                          className={
                            item.sender === "customer"
                              ? styles.messageRowCustomer
                              : styles.messageRowVendor
                          }
                        >
                          <div
                            className={
                              item.sender === "customer"
                                ? styles.customerMessage
                                : styles.vendorMessage
                            }
                          >
                            {item.type === "text" ? (
                              <p>{item.text}</p>
                            ) : (
                              <p>
                                🎙 Voice note
                                {item.text &&
                                item.text !== "Voice note"
                                  ? `: ${item.text}`
                                  : ""}
                              </p>
                            )}

                            <span
                              className={
                                item.sender === "customer"
                                  ? styles.customerTime
                                  : styles.vendorTime
                              }
                            >
                              {item.sender === "customer"
                                ? "You"
                                : selectedEnquiry.vendorName}{" "}
                              · {item.time}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* MESSAGE COMPOSER */}

                  {selectedEnquiry.status === "OPEN" ? (
                    <div className={styles.composer}>
                      <textarea
                        value={message}
                        onChange={(event) =>
                          setMessage(event.target.value)
                        }
                        onKeyDown={handleKeyDown}
                        placeholder="Write a reply..."
                        rows={2}
                        disabled={isSending}
                      />

                      <div className={styles.composerActions}>
                        <button
                          type="button"
                          className={styles.voiceButton}
                          disabled
                          title="Voice messaging will be connected in the next step."
                          style={{
                            opacity: 0.5,
                            cursor: "not-allowed",
                          }}
                        >
                          🎙 Voice note
                        </button>

                        <button
                          type="button"
                          className={styles.sendButton}
                          onClick={handleSendMessage}
                          disabled={
                            !message.trim() || isSending
                          }
                        >
                          {isSending ? "Sending..." : "Send"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.closedConversation}>
                      <p>
                        This enquiry is closed. Start a new service
                        request if you need help again.
                      </p>

                      <Link
                        href="/dashboard/customer/services"
                        className={styles.newRequestButton}
                      >
                        Request a service
                      </Link>
                    </div>
                  )}
                </section>
              ) : null}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
