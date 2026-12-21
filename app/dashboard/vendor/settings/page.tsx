
"use client";

import { ChangeEvent, useState } from "react";
import styles from "./settings.module.css";

type SettingsTab =
  | "personal"
  | "security"
  | "privacy"
  | "deactivate";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("personal");

  const [acceptingRequests, setAcceptingRequests] = useState(true);

  const [editingPersonal, setEditingPersonal] = useState(false);
  const [editingSecurity, setEditingSecurity] = useState(false);

  const [personal, setPersonal] = useState({
    firstName: "Chinedu",
    lastName: "Okoro",
    email: "chinedu@primefix.ng",
    phone: "+234 803 000 4182",
  });

  const [personalDraft, setPersonalDraft] = useState(personal);

  const [profileImage, setProfileImage] = useState<string | null>(null);

  const [security, setSecurity] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [twoFactor, setTwoFactor] = useState(false);

  const [privacy, setPrivacy] = useState({
    profileVisibility: true,
    showPhone: true,
    showEmail: false,
  });

  const [deactivated, setDeactivated] = useState(false);

  const savePersonal = () => {
    setPersonal(personalDraft);
    setEditingPersonal(false);
  };

  const cancelPersonal = () => {
    setPersonalDraft(personal);
    setEditingPersonal(false);
  };

  const saveSecurity = () => {
    if (
      security.newPassword &&
      security.newPassword !== security.confirmPassword
    ) {
      alert("New password and confirmation do not match.");
      return;
    }

    setSecurity({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setEditingSecurity(false);
    alert("Security settings updated.");
  };

  const cancelSecurity = () => {
    setSecurity({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setEditingSecurity(false);
  };

  const handleProfileImageUpload = (
  event: ChangeEvent<HTMLInputElement>
) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select a valid image.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const imageUrl = reader.result as string;

    setProfileImage(imageUrl);

    // Save image so it remains available after navigating
    localStorage.setItem("ojavendor-profile-image", imageUrl);

    // Immediately update sidebar and top-right avatar
    window.dispatchEvent(
      new CustomEvent("ojavendor-profile-image-change", {
        detail: imageUrl,
      })
    );
  };

  reader.readAsDataURL(file);

  event.target.value = "";
};

  const handleDeactivate = () => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate your vendor account?"
    );

    if (!confirmed) return;

    setDeactivated(true);
  };

  return (
    <div className={styles.settingsPage}>
      {/* REQUEST STATUS */}
      <div className={styles.requestBanner}>
        <div className={styles.requestInfo}>
          <span
            className={`${styles.statusDot} ${
              !acceptingRequests ? styles.statusDotOff : ""
            }`}
          ></span>

          <div>
            <strong>
              {acceptingRequests
                ? "Accepting new requests"
                : "Not accepting new requests"}
            </strong>

            <span>
              {acceptingRequests
                ? "Customers can currently send PrimeFix new service requests."
                : "Customers cannot currently send PrimeFix new service requests."}
            </span>
          </div>
        </div>

        <button
          className={`${styles.requestToggle} ${
            acceptingRequests ? styles.requestToggleOn : ""
          }`}
          type="button"
          onClick={() =>
            setAcceptingRequests((current) => !current)
          }
          aria-label={
            acceptingRequests
              ? "Stop accepting new requests"
              : "Accept new requests"
          }
        >
          <span></span>
        </button>
      </div>

      {/* PAGE HEADER */}
      <div className={styles.pageHeader}>
        <h1>Settings</h1>
        <p>Manage your vendor account and preferences.</p>
      </div>

      <div className={styles.settingsLayout}>
        {/* SETTINGS NAV */}
        <aside className={styles.settingsNav}>
          <button
            type="button"
            className={`${styles.settingsNavItem} ${
              activeTab === "personal" ? styles.active : ""
            }`}
            onClick={() => setActiveTab("personal")}
          >
            Personal information
          </button>

          <button
            type="button"
            className={`${styles.settingsNavItem} ${
              activeTab === "security" ? styles.active : ""
            }`}
            onClick={() => setActiveTab("security")}
          >
            Login &amp; security
          </button>

          <button
            type="button"
            className={`${styles.settingsNavItem} ${
              activeTab === "privacy" ? styles.active : ""
            }`}
            onClick={() => setActiveTab("privacy")}
          >
            Privacy
          </button>

          <button
            type="button"
            className={`${styles.settingsNavItem} ${
              activeTab === "deactivate" ? styles.active : ""
            }`}
            onClick={() => setActiveTab("deactivate")}
          >
            Deactivate account
          </button>
        </aside>

        {/* MAIN SETTINGS PANEL */}
        <section className={styles.settingsPanel}>
          {/* PERSONAL INFORMATION */}
          {activeTab === "personal" && (
            <div>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Personal information</h2>
                  <p>
                    Manage your personal information preferences.
                  </p>
                </div>

                {!editingPersonal ? (
                  <button
                    type="button"
                    className={styles.outlineButton}
                    onClick={() => {
                      setPersonalDraft(personal);
                      setEditingPersonal(true);
                    }}
                  >
                    Edit
                  </button>
                ) : (
                  <div className={styles.headerActions}>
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
                      Save
                    </button>
                  </div>
                )}
              </div>

              {/* PROFILE IMAGE */}
              <div className={styles.avatarSection}>
                <input
                  id="profile-image"
                  type="file"
                  accept="image/*"
                  className={styles.profileImageInput}
                  onChange={handleProfileImageUpload}
                />

                <label
                  htmlFor="profile-image"
                  className={styles.avatar}
                  title="Change profile photo"
                >
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className={styles.avatarImage}
                    />
                  ) : (
                    "CO"
                  )}

                  <span className={styles.avatarOverlay}>
                    Change
                  </span>
                </label>
              </div>

              {!editingPersonal ? (
                <div className={styles.personalFields}>
                  <div className={styles.field}>
                    <label>First name</label>
                    <div className={styles.readOnlyField}>
                      {personal.firstName}
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label>Last name</label>
                    <div className={styles.readOnlyField}>
                      {personal.lastName}
                    </div>
                  </div>

                  <div
                    className={`${styles.field} ${styles.fullWidth}`}
                  >
                    <label>Email address</label>
                    <div className={styles.readOnlyField}>
                      {personal.email}
                    </div>
                  </div>

                  <div
                    className={`${styles.field} ${styles.fullWidth}`}
                  >
                    <label>Phone number</label>
                    <div className={styles.readOnlyField}>
                      {personal.phone}
                    </div>
                  </div>
                </div>
              ) : (
                <div className={styles.personalFields}>
                  <div className={styles.field}>
                    <label>First name</label>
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
                    <label>Last name</label>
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
                    <label>Email address</label>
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
                    <label>Phone number</label>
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
                  <h2>Login &amp; security</h2>
                  <p>
                    Manage your login &amp; security preferences.
                  </p>
                </div>

                {!editingSecurity ? (
                  <button
                    type="button"
                    className={styles.outlineButton}
                    onClick={() => setEditingSecurity(true)}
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
                      Save
                    </button>
                  </div>
                )}
              </div>

              <div className={styles.securityFields}>
                <div
                  className={`${styles.field} ${styles.fullWidth}`}
                >
                  <label>Current password</label>

                  <input
                    type="password"
                    value={security.currentPassword}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        currentPassword: event.target.value,
                      })
                    }
                    disabled={!editingSecurity}
                  />
                </div>

                <div className={styles.field}>
                  <label>New password</label>

                  <input
                    type="password"
                    placeholder="At least 8 characters"
                    value={security.newPassword}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        newPassword: event.target.value,
                      })
                    }
                    disabled={!editingSecurity}
                  />
                </div>

                <div className={styles.field}>
                  <label>Confirm new password</label>

                  <input
                    type="password"
                    placeholder="Repeat password"
                    value={security.confirmPassword}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        confirmPassword: event.target.value,
                      })
                    }
                    disabled={!editingSecurity}
                  />
                </div>
              </div>

              <div className={styles.securityDivider}></div>

              <div className={styles.securityOption}>
                <div>
                  <strong>Two-step verification</strong>
                  <span>
                    Add extra security when signing in.
                  </span>
                </div>

                <button
                  type="button"
                  className={`${styles.switch} ${
                    twoFactor ? styles.switchOn : ""
                  }`}
                  onClick={() =>
                    setTwoFactor((current) => !current)
                  }
                  aria-label="Toggle two-step verification"
                >
                  <span></span>
                </button>
              </div>
            </div>
          )}

          {/* PRIVACY */}
          {activeTab === "privacy" && (
            <div>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Privacy</h2>
                  <p>
                    Manage your profile visibility and contact
                    preferences.
                  </p>
                </div>
              </div>

              <div className={styles.privacyList}>
                <PrivacyRow
                  title="Public vendor profile"
                  description="Allow customers to discover your business profile."
                  enabled={privacy.profileVisibility}
                  onToggle={() =>
                    setPrivacy({
                      ...privacy,
                      profileVisibility:
                        !privacy.profileVisibility,
                    })
                  }
                />

                <PrivacyRow
                  title="Show phone number"
                  description="Allow customers to see your phone number on your profile."
                  enabled={privacy.showPhone}
                  onToggle={() =>
                    setPrivacy({
                      ...privacy,
                      showPhone: !privacy.showPhone,
                    })
                  }
                />

                <PrivacyRow
                  title="Show email address"
                  description="Allow customers to see your email address on your profile."
                  enabled={privacy.showEmail}
                  onToggle={() =>
                    setPrivacy({
                      ...privacy,
                      showEmail: !privacy.showEmail,
                    })
                  }
                />
              </div>
            </div>
          )}

          {/* DEACTIVATE ACCOUNT */}
          {activeTab === "deactivate" && (
            <div>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Deactivate account</h2>
                  <p>
                    Manage your deactivate account preferences.
                  </p>
                </div>
              </div>

              {!deactivated ? (
                <div className={styles.deactivateBox}>
                  <div className={styles.warningIcon}>♢</div>

                  <h3>Deactivate your account</h3>

                  <p>
                    Your profile will be hidden and active requests
                    must be resolved first. You can contact support
                    to reactivate within 30 days.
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
                  <strong>Deactivation requested.</strong>
                  <span>
                    Your account is now scheduled for deactivation.
                  </span>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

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
        <span></span>
      </button>
    </div>
  );
}