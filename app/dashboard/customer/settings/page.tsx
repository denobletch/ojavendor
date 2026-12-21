
"use client";

import {
  ChangeEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import CustomerSidebar from "../customerSidebar";
import styles from "./settings.module.css";
import CustomerTopbar from "../customerTopbar";

type SettingsTab =
  | "personal"
  | "security"
  | "notifications"
  | "privacy"
  | "deactivate";

type PersonalInfo = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

type NotificationSettings = {
  serviceRequests: boolean;
  messages: boolean;
  recommendations: boolean;
  newsletter: boolean;
};

type PrivacySettings = {
  showPhone: boolean;
  personalisedRecommendations: boolean;
  activityHistory: boolean;
};

const defaultPersonal: PersonalInfo = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
};

const defaultNotifications: NotificationSettings = {
  serviceRequests: true,
  messages: true,
  recommendations: true,
  newsletter: true,
};

const defaultPrivacy: PrivacySettings = {
  showPhone: true,
  personalisedRecommendations: true,
  activityHistory: true,
};

export default function CustomerSettingsPage() {
  const [activeTab, setActiveTab] =
    useState<SettingsTab>("personal");

  const [personal, setPersonal] =
    useState<PersonalInfo>(defaultPersonal);

  const [personalDraft, setPersonalDraft] =
    useState<PersonalInfo>(defaultPersonal);

  const [editingPersonal, setEditingPersonal] =
    useState(false);

  const [profileImage, setProfileImage] =
    useState<string | null>(null);

  const [uploadingProfileImage, setUploadingProfileImage] =
    useState(false);

  const [securityEditing, setSecurityEditing] =
    useState(false);

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [twoFactor, setTwoFactor] =
    useState(false);

  const [notifications, setNotifications] =
    useState<NotificationSettings>(defaultNotifications);

  const [notificationDraft, setNotificationDraft] =
    useState<NotificationSettings>(defaultNotifications);

  const [editingNotifications, setEditingNotifications] =
    useState(false);

  const [privacy, setPrivacy] =
    useState<PrivacySettings>(defaultPrivacy);

  const [deactivationRequested, setDeactivationRequested] =
    useState(false);

  const [message, setMessage] = useState("");

  /* =========================================================
     LOAD CUSTOMER PROFILE AND SAVED SETTINGS
  ========================================================= */

  useEffect(() => {
    let cancelled = false;

    // Load local preferences only.
    try {
      const profileRaw = localStorage.getItem(
        "ojavendor-customer-profile"
      );

      if (profileRaw) {
        const profile = JSON.parse(profileRaw);

        if (profile.notifications) {
          setNotifications({
            ...defaultNotifications,
            ...profile.notifications,
          });

          setNotificationDraft({
            ...defaultNotifications,
            ...profile.notifications,
          });
        }

        if (profile.privacy) {
          setPrivacy({
            ...defaultPrivacy,
            ...profile.privacy,
          });
        }

        if (typeof profile.twoFactor === "boolean") {
          setTwoFactor(profile.twoFactor);
        }
      }
    } catch {
      // Keep default preferences if local storage is invalid.
    }

    // Load the actual customer profile from the database.
    const loadCustomerProfile = async () => {
      try {
        const response = await fetch(
          "/api/customer/profile",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (
          !response.ok ||
          !data.success ||
          !data.customer
        ) {
          throw new Error(
            data.message ||
              "Unable to load customer profile."
          );
        }

        if (!cancelled) {
          const fullName =
            typeof data.customer.fullName === "string"
              ? data.customer.fullName.trim()
              : "";

          const nameParts = fullName
            ? fullName.split(/\s+/).filter(Boolean)
            : [];

          const loadedPersonal: PersonalInfo = {
            firstName: nameParts[0] || "",
            lastName: nameParts.slice(1).join(" "),
            email: data.customer.email || "",
            phone: data.customer.phone || "",
          };

          setPersonal(loadedPersonal);
          setPersonalDraft(loadedPersonal);

          setProfileImage(
            data.customer.profileImage ?? null
          );
        }
      } catch (error) {
        console.error(
          "Customer profile loading error:",
          error
        );
      }
    };

    void loadCustomerProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  /* =========================================================
     HELPERS
  ========================================================= */

  const initials = useMemo(() => {
    const first = personal.firstName.trim().charAt(0);
    const last = personal.lastName.trim().charAt(0);

    return (
      `${first}${last}`.toUpperCase() || "C"
    );
  }, [personal.firstName, personal.lastName]);

  const saveCustomerProfile = (
    updates: Record<string, unknown>
  ) => {
    try {
      const existingRaw = localStorage.getItem(
        "ojavendor-customer-profile"
      );

      const existing = existingRaw
        ? JSON.parse(existingRaw)
        : {};

      localStorage.setItem(
        "ojavendor-customer-profile",
        JSON.stringify({
          ...existing,
          ...updates,
        })
      );
    } catch {
      // Local preferences are maintained for compatibility.
    }
  };

  const showMessage = (text: string) => {
    setMessage(text);

    window.setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  /* =========================================================
     PERSONAL INFORMATION
  ========================================================= */

  const startPersonalEdit = () => {
    setPersonalDraft(personal);
    setEditingPersonal(true);
    setMessage("");
  };

  const cancelPersonal = () => {
    setPersonalDraft(personal);
    setEditingPersonal(false);
  };

  const savePersonal = async () => {
    const firstName = personalDraft.firstName.trim();
    const lastName = personalDraft.lastName.trim();
    const email = personalDraft.email.trim().toLowerCase();
    const phone = personalDraft.phone.trim();

    if (!firstName || !lastName || !email) {
      showMessage(
        "Please complete your first name, last name and email."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage("Please enter a valid email address.");
      return;
    }

    try {
      const response = await fetch(
        "/api/customer/profile",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            firstName,
            lastName,
            email,
            phone,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to save personal information."
        );
      }

      const updatedPersonal: PersonalInfo = {
        firstName,
        lastName,
        email,
        phone,
      };

      setPersonal(updatedPersonal);
      setPersonalDraft(updatedPersonal);
      setEditingPersonal(false);

      // Keep older local account data in sync.
      try {
        const accountRaw = localStorage.getItem(
          "ojavendor-account"
        );

        if (accountRaw) {
          const account = JSON.parse(accountRaw);

          localStorage.setItem(
            "ojavendor-account",
            JSON.stringify({
              ...account,
              fullName: `${firstName} ${lastName}`,
              email,
              phone,
            })
          );
        }

        const currentUserRaw = localStorage.getItem(
          "ojavendor-current-user"
        );

        if (currentUserRaw) {
          const currentUser = JSON.parse(currentUserRaw);

          localStorage.setItem(
            "ojavendor-current-user",
            JSON.stringify({
              ...currentUser,
              fullName: `${firstName} ${lastName}`,
              email,
            })
          );
        }
      } catch {
        // Local storage is maintained for compatibility only.
      }

      saveCustomerProfile({
        personal: updatedPersonal,
      });

      window.dispatchEvent(
        new Event("ojavendor-profile-change")
      );

      showMessage("Personal information saved.");
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Unable to save personal information."
      );
    }
  };

  /* =========================================================
     PROFILE IMAGE - CLOUDINARY
  ========================================================= */

  const handleProfileImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type)
    ) {
      showMessage(
        "Only JPG, PNG and WEBP images are allowed."
      );

      event.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      showMessage(
        "Please choose an image smaller than 3MB."
      );

      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploadingProfileImage(true);

    try {
      const response = await fetch(
        "/api/customer/profile-image",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (
        !response.ok ||
        !data.success ||
        !data.profileImage
      ) {
        throw new Error(
          data.message ||
            "Unable to upload profile picture."
        );
      }

      setProfileImage(data.profileImage);

      window.dispatchEvent(
        new Event("ojavendor-profile-image-change")
      );

      showMessage("Profile picture updated.");
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Unable to upload this image."
      );
    } finally {
      setUploadingProfileImage(false);
      event.target.value = "";
    }
  };

  const removeProfileImage = async () => {
    if (uploadingProfileImage) return;

    setUploadingProfileImage(true);

    try {
      const response = await fetch(
        "/api/customer/profile-image",
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to remove profile picture."
        );
      }

      setProfileImage(null);

      window.dispatchEvent(
        new Event("ojavendor-profile-image-change")
      );

      showMessage("Profile picture removed.");
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Unable to remove profile picture."
      );
    } finally {
      setUploadingProfileImage(false);
    }
  };

  /* =========================================================
     LOGIN & SECURITY
  ========================================================= */

  const startSecurityEdit = () => {
    setSecurityEditing(true);
    setMessage("");
  };

  const cancelSecurity = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSecurityEditing(false);
  };

  const saveSecurity = () => {
    if (!currentPassword) {
      showMessage(
        "Enter your current password first."
      );
      return;
    }

    if (!newPassword) {
      showMessage("Enter a new password.");
      return;
    }

    if (newPassword.length < 8) {
      showMessage(
        "Your new password must be at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage(
        "New password and confirmation do not match."
      );
      return;
    }

    try {
      const accountRaw = localStorage.getItem(
        "ojavendor-account"
      );

      if (!accountRaw) {
        showMessage(
          "Your account could not be found."
        );
        return;
      }

      const account = JSON.parse(accountRaw);

      if (
        account.password &&
        account.password !== currentPassword
      ) {
        showMessage(
          "Your current password is incorrect."
        );
        return;
      }

      localStorage.setItem(
        "ojavendor-account",
        JSON.stringify({
          ...account,
          password: newPassword,
        })
      );
    } catch {
      showMessage(
        "Unable to update your password."
      );
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSecurityEditing(false);

    showMessage("Password updated successfully.");
  };

  const toggleTwoFactor = () => {
    const next = !twoFactor;

    setTwoFactor(next);

    saveCustomerProfile({
      twoFactor: next,
    });

    showMessage(
      next
        ? "Two-step verification enabled."
        : "Two-step verification disabled."
    );
  };

  /* =========================================================
     NOTIFICATIONS
  ========================================================= */

  const startNotificationEdit = () => {
    setNotificationDraft(notifications);
    setEditingNotifications(true);
    setMessage("");
  };

  const cancelNotifications = () => {
    setNotificationDraft(notifications);
    setEditingNotifications(false);
  };

  const saveNotifications = () => {
    setNotifications(notificationDraft);

    saveCustomerProfile({
      notifications: notificationDraft,
    });

    setEditingNotifications(false);

    showMessage(
      "Notification preferences saved."
    );
  };

  const toggleNotification = (
    key: keyof NotificationSettings
  ) => {
    if (!editingNotifications) return;

    setNotificationDraft((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  /* =========================================================
     PRIVACY
  ========================================================= */

  const togglePrivacy = (
    key: keyof PrivacySettings
  ) => {
    setPrivacy((current) => {
      const next = {
        ...current,
        [key]: !current[key],
      };

      saveCustomerProfile({
        privacy: next,
      });

      return next;
    });
  };

  const downloadData = () => {
    try {
      const account = localStorage.getItem(
        "ojavendor-account"
      );

      const profile = localStorage.getItem(
        "ojavendor-customer-profile"
      );

      const currentUser = localStorage.getItem(
        "ojavendor-current-user"
      );

      const data = {
        account: account
          ? JSON.parse(account)
          : null,
        profile: profile
          ? JSON.parse(profile)
          : null,
        currentUser: currentUser
          ? JSON.parse(currentUser)
          : null,
      };

      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        {
          type: "application/json",
        }
      );

      const url = URL.createObjectURL(blob);

      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = "ojavendor-my-data.json";

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      URL.revokeObjectURL(url);

      showMessage(
        "Your OjaVendor data has been downloaded."
      );
    } catch {
      showMessage(
        "Unable to prepare your data download."
      );
    }
  };

  /* =========================================================
     DEACTIVATE ACCOUNT
  ========================================================= */

  const handleDeactivate = () => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate your customer account?"
    );

    if (!confirmed) return;

    try {
      const accountRaw = localStorage.getItem(
        "ojavendor-account"
      );

      if (accountRaw) {
        const account = JSON.parse(accountRaw);

        localStorage.setItem(
          "ojavendor-account",
          JSON.stringify({
            ...account,
            deactivated: true,
          })
        );
      }

      localStorage.removeItem(
        "ojavendor-current-user"
      );

      setDeactivationRequested(true);
    } catch {
      showMessage(
        "Unable to deactivate your account."
      );
    }
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className={styles.settingsPage}>
      <CustomerSidebar />

      <main className={styles.main}>
        {/* TOP BAR */}

        {/* SHARED CUSTOMER TOP BAR */}
<CustomerTopbar />

        {/* CONTENT */}

        <section className={styles.content}>
          <div className={styles.pageHeader}>
            <h1>Settings</h1>

            <p>
              Manage your customer account and
              preferences.
            </p>
          </div>

          {message && (
            <div
              className={styles.successMessage}
              role="status"
            >
              <span>✓</span>
              {message}
            </div>
          )}

          <div className={styles.settingsLayout}>
            {/* SETTINGS NAVIGATION */}

            <aside className={styles.settingsNav}>
              <button
                type="button"
                className={`${styles.settingsNavItem} ${
                  activeTab === "personal"
                    ? styles.active
                    : ""
                }`}
                onClick={() =>
                  setActiveTab("personal")
                }
              >
                Personal information
              </button>

              <button
                type="button"
                className={`${styles.settingsNavItem} ${
                  activeTab === "security"
                    ? styles.active
                    : ""
                }`}
                onClick={() =>
                  setActiveTab("security")
                }
              >
                Login &amp; security
              </button>

              <button
                type="button"
                className={`${styles.settingsNavItem} ${
                  activeTab === "notifications"
                    ? styles.active
                    : ""
                }`}
                onClick={() =>
                  setActiveTab("notifications")
                }
              >
                Notifications
              </button>

              <button
                type="button"
                className={`${styles.settingsNavItem} ${
                  activeTab === "privacy"
                    ? styles.active
                    : ""
                }`}
                onClick={() =>
                  setActiveTab("privacy")
                }
              >
                Privacy
              </button>

              <button
                type="button"
                className={`${styles.settingsNavItem} ${
                  activeTab === "deactivate"
                    ? styles.active
                    : ""
                }`}
                onClick={() =>
                  setActiveTab("deactivate")
                }
              >
                Deactivate account
              </button>
            </aside>

            {/* MAIN PANEL */}

            <section className={styles.settingsPanel}>
              {/* PERSONAL INFORMATION */}

              {activeTab === "personal" && (
                <div>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>
                        Personal information
                      </h2>

                      <p>
                        Manage your personal
                        information preferences.
                      </p>
                    </div>

                    {!editingPersonal ? (
                      <button
                        type="button"
                        className={styles.outlineButton}
                        onClick={startPersonalEdit}
                      >
                        Edit
                      </button>
                    ) : (
                      <div
                        className={styles.headerActions}
                      >
                        <button
                          type="button"
                          className={styles.cancelButton}
                          onClick={cancelPersonal}
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          className={styles.primaryButton}
                          onClick={savePersonal}
                        >
                          Save changes
                        </button>
                      </div>
                    )}
                  </div>

                  {/* PROFILE IMAGE */}

                  <div className={styles.avatarSection}>
                    <div className={styles.avatar}>
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt="Your profile"
                        />
                      ) : (
                        initials
                      )}
                    </div>

                    <div className={styles.avatarActions}>
                      <input
                        id="customer-profile-image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className={styles.profileImageInput}
                        onChange={handleProfileImageUpload}
                        disabled={uploadingProfileImage}
                      />

                      <label
                        htmlFor="customer-profile-image"
                        className={styles.changePhotoButton}
                        aria-disabled={uploadingProfileImage}
                      >
                        {uploadingProfileImage
                          ? "Uploading..."
                          : "Change photo"}
                      </label>

                      {profileImage && (
                        <button
                          type="button"
                          className={styles.removePhotoButton}
                          onClick={removeProfileImage}
                          disabled={uploadingProfileImage}
                        >
                          Remove
                        </button>
                      )}

                      <span>
                        JPG, PNG or WEBP. Max 3MB.
                      </span>
                    </div>
                  </div>

                  {!editingPersonal ? (
                    <div className={styles.personalFields}>
                      <div className={styles.field}>
                        <label>
                          First name
                        </label>

                        <div className={styles.readOnlyField}>
                          {personal.firstName}
                        </div>
                      </div>

                      <div className={styles.field}>
                        <label>
                          Last name
                        </label>

                        <div className={styles.readOnlyField}>
                          {personal.lastName}
                        </div>
                      </div>

                      <div
                        className={`${styles.field} ${styles.fullWidth}`}
                      >
                        <label>
                          Email address
                        </label>

                        <div className={styles.readOnlyField}>
                          {personal.email}
                        </div>
                      </div>

                      <div
                        className={`${styles.field} ${styles.fullWidth}`}
                      >
                        <label>
                          Phone number
                        </label>

                        <div className={styles.readOnlyField}>
                          {personal.phone}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.personalFields}>
                      <div className={styles.field}>
                        <label>
                          First name
                        </label>

                        <input
                          value={personalDraft.firstName}
                          onChange={(event) =>
                            setPersonalDraft({
                              ...personalDraft,
                              firstName: event.target.value,
                            })
                          }
                        />
                      </div>

                      <div className={styles.field}>
                        <label>
                          Last name
                        </label>

                        <input
                          value={personalDraft.lastName}
                          onChange={(event) =>
                            setPersonalDraft({
                              ...personalDraft,
                              lastName: event.target.value,
                            })
                          }
                        />
                      </div>

                      <div
                        className={`${styles.field} ${styles.fullWidth}`}
                      >
                        <label>
                          Email address
                        </label>

                        <input
                          type="email"
                          value={personalDraft.email}
                          onChange={(event) =>
                            setPersonalDraft({
                              ...personalDraft,
                              email: event.target.value,
                            })
                          }
                        />
                      </div>

                      <div
                        className={`${styles.field} ${styles.fullWidth}`}
                      >
                        <label>
                          Phone number
                        </label>

                        <input
                          value={personalDraft.phone}
                          onChange={(event) =>
                            setPersonalDraft({
                              ...personalDraft,
                              phone: event.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* LOGIN & SECURITY */}

              {activeTab === "security" && (
                <div>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>
                        Login &amp; security
                      </h2>

                      <p>
                        Manage your login &amp;
                        security preferences.
                      </p>
                    </div>

                    {!securityEditing ? (
                      <button
                        type="button"
                        className={styles.outlineButton}
                        onClick={startSecurityEdit}
                      >
                        Edit
                      </button>
                    ) : (
                      <div className={styles.headerActions}>
                        <button
                          type="button"
                          className={styles.cancelButton}
                          onClick={cancelSecurity}
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          className={styles.primaryButton}
                          onClick={saveSecurity}
                        >
                          Save changes
                        </button>
                      </div>
                    )}
                  </div>

                  <div className={styles.securityFields}>
                    <div
                      className={`${styles.field} ${styles.fullWidth}`}
                    >
                      <label>
                        Current password
                      </label>

                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(event) =>
                          setCurrentPassword(event.target.value)
                        }
                        disabled={!securityEditing}
                      />
                    </div>

                    <div className={styles.field}>
                      <label>
                        New password
                      </label>

                      <input
                        type="password"
                        placeholder="At least 8 characters"
                        value={newPassword}
                        onChange={(event) =>
                          setNewPassword(event.target.value)
                        }
                        disabled={!securityEditing}
                      />
                    </div>

                    <div className={styles.field}>
                      <label>
                        Confirm new password
                      </label>

                      <input
                        type="password"
                        placeholder="Repeat password"
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        disabled={!securityEditing}
                      />
                    </div>
                  </div>

                  <div className={styles.securityDivider} />

                  <div className={styles.securityOption}>
                    <div>
                      <strong>
                        Two-step verification
                      </strong>

                      <span>
                        Add extra security when
                        signing in.
                      </span>
                    </div>

                    <button
                      type="button"
                      className={`${styles.switch} ${
                        twoFactor ? styles.switchOn : ""
                      }`}
                      onClick={toggleTwoFactor}
                      aria-label="Toggle two-step verification"
                    >
                      <span />
                    </button>
                  </div>
                </div>
              )}

              {/* NOTIFICATIONS */}

              {activeTab === "notifications" && (
                <div>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>
                        Notifications
                      </h2>

                      <p>
                        Manage the notifications
                        you receive from OjaVendor.
                      </p>
                    </div>

                    {!editingNotifications ? (
                      <button
                        type="button"
                        className={styles.outlineButton}
                        onClick={startNotificationEdit}
                      >
                        Edit
                      </button>
                    ) : (
                      <div className={styles.headerActions}>
                        <button
                          type="button"
                          className={styles.cancelButton}
                          onClick={cancelNotifications}
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          className={styles.primaryButton}
                          onClick={saveNotifications}
                        >
                          Save changes
                        </button>
                      </div>
                    )}
                  </div>

                  <div className={styles.notificationList}>
                    <NotificationRow
                      title="Service requests"
                      description="Updates about your service requests."
                      enabled={notificationDraft.serviceRequests}
                      editable={editingNotifications}
                      onToggle={() =>
                        toggleNotification("serviceRequests")
                      }
                    />

                    <NotificationRow
                      title="Messages"
                      description="New messages from businesses and providers."
                      enabled={notificationDraft.messages}
                      editable={editingNotifications}
                      onToggle={() =>
                        toggleNotification("messages")
                      }
                    />

                    <NotificationRow
                      title="Recommendations"
                      description="Relevant service and marketplace suggestions."
                      enabled={notificationDraft.recommendations}
                      editable={editingNotifications}
                      onToggle={() =>
                        toggleNotification("recommendations")
                      }
                    />

                    <NotificationRow
                      title="Email newsletter"
                      description="Occasional OjaVendor product and marketplace updates."
                      enabled={notificationDraft.newsletter}
                      editable={editingNotifications}
                      onToggle={() =>
                        toggleNotification("newsletter")
                      }
                    />
                  </div>
                </div>
              )}

              {/* PRIVACY */}

              {activeTab === "privacy" && (
                <div>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>
                        Privacy
                      </h2>

                      <p>
                        Manage your privacy
                        preferences.
                      </p>
                    </div>

                    <button
                      type="button"
                      className={styles.outlineButton}
                      onClick={() =>
                        showMessage(
                          "Privacy preferences are saved automatically."
                        )
                      }
                    >
                      Edit
                    </button>
                  </div>

                  <div className={styles.privacyList}>
                    <PrivacyRow
                      title="Show phone number"
                      description="Allow accepted connections to see your phone number."
                      enabled={privacy.showPhone}
                      onToggle={() =>
                        togglePrivacy("showPhone")
                      }
                    />

                    <PrivacyRow
                      title="Personalised recommendations"
                      description="Use marketplace activity to improve suggestions."
                      enabled={privacy.personalisedRecommendations}
                      onToggle={() =>
                        togglePrivacy("personalisedRecommendations")
                      }
                    />

                    <PrivacyRow
                      title="Activity history"
                      description="Keep recent search and profile activity."
                      enabled={privacy.activityHistory}
                      onToggle={() =>
                        togglePrivacy("activityHistory")
                      }
                    />
                  </div>

                  <button
                    type="button"
                    className={styles.dataLink}
                    onClick={downloadData}
                  >
                    Download a copy of my data
                  </button>
                </div>
              )}

              {/* DEACTIVATE ACCOUNT */}

              {activeTab === "deactivate" && (
                <div>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>
                        Deactivate account
                      </h2>

                      <p>
                        Temporarily deactivate
                        your OjaVendor customer
                        account.
                      </p>
                    </div>
                  </div>

                  {!deactivationRequested ? (
                    <div className={styles.deactivateBox}>
                      <div className={styles.warningIcon}>
                        !
                      </div>

                      <h3>
                        Deactivate your account
                      </h3>

                      <p>
                        Your account will no
                        longer be available for
                        normal use. You can contact
                        OjaVendor support if you
                        need help restoring your
                        account.
                      </p>

                      <button
                        type="button"
                        className={styles.deactivateButton}
                        onClick={handleDeactivate}
                      >
                        Start deactivation
                      </button>
                    </div>
                  ) : (
                    <div className={styles.deactivatedMessage}>
                      <div className={styles.successIcon}>
                        ✓
                      </div>

                      <strong>
                        Deactivation requested.
                      </strong>

                      <span>
                        Your customer account has
                        been deactivated.
                      </span>

                      <Link
                        href="/auth"
                        className={styles.primaryButton}
                      >
                        Return to sign in
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}

/* =========================================================
   NOTIFICATION ROW
========================================================= */

function NotificationRow({
  title,
  description,
  enabled,
  editable,
  onToggle,
}: {
  title: string;
  description: string;
  enabled: boolean;
  editable: boolean;
  onToggle: () => void;
}) {
  return (
    <div className={styles.notificationRow}>
      <div>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>

      <button
        type="button"
        className={`${styles.switch} ${
          enabled ? styles.switchOn : ""
        }`}
        onClick={onToggle}
        disabled={!editable}
        aria-label={`Toggle ${title}`}
      >
        <span />
      </button>
    </div>
  );
}

/* =========================================================
   PRIVACY ROW
========================================================= */

function PrivacyRow({
  title,
  description,
  enabled,
  onToggle,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className={styles.notificationRow}>
      <div>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>

      <button
        type="button"
        className={`${styles.switch} ${
          enabled ? styles.switchOn : ""
        }`}
        onClick={onToggle}
        aria-label={`Toggle ${title}`}
      >
        <span />
      </button>
    </div>
  );
}
