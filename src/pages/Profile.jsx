import React, { useEffect, useState } from "react";
import api from "../api/axios";
import {
  UserRound,
  BriefcaseBusiness,
  Wallet,
  CalendarDays,
  ShieldCheck,
  Eye,
  EyeOff,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  Clock3,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "../utils/dateUtils";
import Loader from "../components/Loader";

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") return "--";
  return value;
};

const formatCurrency = (value) => {
  if (value === null || value === undefined) return "--";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
};

const getFullName = (person) => {
  if (!person) return "--";

  return (
    [person.firstName, person.middleName, person.lastName]
      .filter(Boolean)
      .join(" ") || "--"
  );
};

const getReferenceName = (value) => {
  if (!value) return "--";

  if (typeof value === "string") return value;

  return value.name || value.roleName || value.firstName || value.code || "--";
};

const ProfileInfo = ({ label, value, icon: Icon }) => (
  <div className="min-w-0">
    <p className="text-sm text-muted-foreground mb-1">{label}</p>

    <div className="flex items-center gap-2 min-w-0">
      {Icon && <Icon className="w-4 h-4 text-primary shrink-0" />}

      <p className="text-sm font-medium text-foreground wrap-break-word">
        {formatValue(value)}
      </p>
    </div>
  </div>
);

const ProfileSection = ({
  title,
  description,
  icon: Icon,
  children,
  action,
}) => (
  <section className="rounded-xl border border-border bg-card shadow-sm overflow-hidden min-w-0">
    <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
      <div className="flex items-start gap-3 min-w-0">
        <div className="rounded-lg bg-primary/10 p-2 shrink-0">
          <Icon className="w-5 h-5 text-primary" />
        </div>

        <div className="min-w-0">
          <h3 className="font-semibold text-foreground">{title}</h3>
          {description && (
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          )}
        </div>
      </div>

      {action}
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-6 p-5 sm:p-6">
      {children}
    </div>
  </section>
);

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSalary, setShowSalary] = useState(false);

  const fetchProfile = async () => {
    setLoading(true);

    try {
      const res = await api.get("/profile/me");

      if (res.data.success) {
        setProfile(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);

      toast.error(
        error.response?.data?.message || "Failed to fetch your profile.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card py-12">
        <Loader />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-xl border border-border bg-card py-16 px-6 text-center">
        <UserRound className="w-10 h-10 text-muted-foreground mx-auto mb-3" />

        <h3 className="text-lg font-semibold text-foreground">
          Unable to Load Profile
        </h3>

        <p className="text-sm text-muted-foreground mt-2 mb-5">
          We couldn't retrieve your profile information.
        </p>

        <button
          onClick={fetchProfile}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    );
  }

  const { account, employee, payroll, leaveBalances = [] } = profile;

  const fullName = getFullName(employee);
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const address = employee.address
    ? [
        employee.address.addressLine1,
        employee.address.addressLine2,
        employee.address.city,
        employee.address.state,
        employee.address.country,
        employee.address.pincode,
      ]
        .filter(Boolean)
        .join(", ")
    : "--";

  const reportingManager = employee.reportingManager
    ? getFullName(employee.reportingManager)
    : "--";

  const salaryValue = (value) =>
    showSalary ? formatCurrency(value) : "₹ ••••••";

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="rounded-xl border border-border bg-card shadow-sm p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {employee.profileImage ? (
            <img
              src={employee.profileImage}
              alt={fullName}
              className="w-20 h-20 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-semibold shrink-0">
              {initials || "U"}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-bold text-foreground wrap-break-word">
              {fullName}
            </h3>

            <p className="text-sm text-muted-foreground mt-1">
              {getReferenceName(employee.designation)}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-3">
              <span className="rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">
                {formatValue(employee.employeeCode)}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  employee.isActive
                    ? "bg-success/10 text-success"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {employee.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <ProfileSection
        title="Personal Information"
        description="Your basic personal and contact details."
        icon={UserRound}
      >
        <ProfileInfo label="First Name" value={employee.firstName} />
        <ProfileInfo label="Middle Name" value={employee.middleName} />
        <ProfileInfo label="Last Name" value={employee.lastName} />
        <ProfileInfo
          label="Date of Birth"
          value={formatDate(employee.dateOfBirth)}
        />
        <ProfileInfo label="Gender" value={employee.gender} />
        <ProfileInfo label="Marital Status" value={employee.maritalStatus} />
        <ProfileInfo
          label="Personal Email"
          value={employee.personalEmail}
          icon={Mail}
        />
        <ProfileInfo
          label="Official Email"
          value={employee.officialEmail}
          icon={Mail}
        />
        <ProfileInfo
          label="Mobile Number"
          value={employee.mobileNumber}
          icon={Phone}
        />
        <ProfileInfo label="Address" value={address} icon={MapPin} />
        <ProfileInfo
          label="Emergency Contact"
          value={employee.emergencyContact?.name}
        />
        <ProfileInfo
          label="Emergency Contact Number"
          value={employee.emergencyContact?.mobileNumber}
          icon={Phone}
        />
      </ProfileSection>

      <ProfileSection
        title="Employment Information"
        description="Your current position and employment details."
        icon={BriefcaseBusiness}
      >
        <ProfileInfo label="Employee Code" value={employee.employeeCode} />
        <ProfileInfo
          label="Joining Date"
          value={formatDate(employee.joiningDate)}
        />
        <ProfileInfo
          label="Department"
          value={getReferenceName(employee.department)}
        />
        <ProfileInfo
          label="Designation"
          value={getReferenceName(employee.designation)}
        />
        <ProfileInfo
          label="Employee Type"
          value={getReferenceName(employee.employeeType)}
        />
        <ProfileInfo
          label="Employee Status"
          value={getReferenceName(employee.employeeStatus)}
        />
        <ProfileInfo label="Reporting Manager" value={reportingManager} />
        <ProfileInfo label="Shift" value={employee.shift?.name} icon={Clock3} />
        <ProfileInfo
          label="Shift Timing"
          value={
            employee.shift?.startTime && employee.shift?.endTime
              ? `${employee.shift.startTime} - ${employee.shift.endTime}`
              : "--"
          }
        />
      </ProfileSection>

      <ProfileSection
        title="Salary Information"
        description="Your latest generated payroll details."
        icon={Wallet}
        action={
          <button
            type="button"
            onClick={() => setShowSalary((prev) => !prev)}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:opacity-80 transition shrink-0 cursor-pointer"
          >
            {showSalary ? (
              <>
                <EyeOff className="w-4 h-4" />
                <span className="hidden sm:inline">Hide</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">Show</span>
              </>
            )}
          </button>
        }
      >
        {payroll ? (
          <>
            <ProfileInfo
              label="Payroll Month"
              value={`${payroll.payrollMonth} / ${payroll.payrollYear}`}
            />
            <ProfileInfo
              label="Gross Salary"
              value={salaryValue(payroll.grossSalary)}
            />
            <ProfileInfo
              label="Total Earnings"
              value={salaryValue(payroll.totalEarnings)}
            />
            <ProfileInfo
              label="Total Deductions"
              value={salaryValue(payroll.totalDeductions)}
            />
            <ProfileInfo
              label="Net Salary"
              value={salaryValue(payroll.netSalary)}
            />

            <div className="sm:col-span-2 xl:col-span-3">
              <p className="text-sm text-muted-foreground mb-3">
                Salary Components
              </p>

              {payroll.salaryStructure?.length ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {payroll.salaryStructure.map((item, index) => (
                    <div
                      key={item._id || index}
                      className="rounded-lg border border-border bg-muted/30 p-4"
                    >
                      <p className="text-sm text-muted-foreground">
                        {getReferenceName(item.salaryComponent)}
                      </p>

                      <p className="font-semibold text-foreground mt-2">
                        {salaryValue(item.value)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No salary components available.
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="sm:col-span-2 xl:col-span-3 py-5 text-center">
            <p className="text-sm text-muted-foreground">
              No payroll has been generated for your employee profile yet.
            </p>
          </div>
        )}
      </ProfileSection>

      <ProfileSection
        title="Leave Balances"
        description={`Your leave allocation and remaining balance for ${profile.currentYear || new Date().getFullYear()}.`}
        icon={CalendarDays}
      >
        {leaveBalances.length ? (
          leaveBalances.map((leave) => (
            <div
              key={leave._id}
              className="rounded-lg border border-border bg-muted/30 p-4"
            >
              <p className="font-semibold text-foreground">
                {getReferenceName(leave.leaveType)}
              </p>

              <div className="grid grid-cols-3 gap-2 mt-4">
                <div>
                  <p className="text-xs text-muted-foreground">Allocated</p>
                  <p className="text-lg font-semibold text-foreground mt-1">
                    {leave.allocatedDays ?? 0}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Used</p>
                  <p className="text-lg font-semibold text-foreground mt-1">
                    {leave.usedDays ?? 0}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Remaining</p>
                  <p className="text-lg font-semibold text-primary mt-1">
                    {leave.remainingDays ?? 0}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="sm:col-span-2 xl:col-span-3 py-5 text-center">
            <p className="text-sm text-muted-foreground">
              No leave balance information available.
            </p>
          </div>
        )}
      </ProfileSection>

      <ProfileSection
        title="Account Information"
        description="Your Nexora login and account details."
        icon={ShieldCheck}
      >
        <ProfileInfo label="Username" value={account.username} />
        <ProfileInfo label="Login Email" value={account.email} icon={Mail} />
        <ProfileInfo label="Role" value={getReferenceName(account.role)} />
        <ProfileInfo
          label="Account Status"
          value={account.isActive ? "Active" : "Inactive"}
        />
        <ProfileInfo
          label="Account Created"
          value={formatDate(account.createdAt)}
        />
      </ProfileSection>
    </div>
  );
};

export default Profile;
