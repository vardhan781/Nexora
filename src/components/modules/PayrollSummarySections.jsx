export const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export const SummarySection = ({ title, children, className = "" }) => (
  <section className={`space-y-3 ${className}`}>
    {title && (
      <h3 className="text-xs font-medium text-muted-foreground">
        {title}
      </h3>
    )}
    {children}
  </section>
);

export const EmployeeHeaderCard = ({ employee, periodLabel }) => {
  const fullName = [
    employee?.firstName,
    employee?.middleName,
    employee?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-border bg-muted/40 p-4">
      <div>
        <p className="text-xs font-medium text-muted-foreground">
          Employee
        </p>
        <h3 className="text-lg font-medium text-foreground mt-0.5">
          {fullName}
        </h3>
        <p className="text-sm text-muted-foreground">
          {employee?.employeeCode}
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card px-4 py-2.5 self-start sm:self-auto">
        <p className="text-xs text-muted-foreground">Payroll Period</p>
        <p className="text-sm font-medium text-card-foreground mt-0.5">
          {periodLabel}
        </p>
      </div>
    </div>
  );
};

export const AttendanceSummaryGrid = ({ items, data }) => (
  <SummarySection title="Attendance Summary">
    <div className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-3">
      {items.map((item) => (
        <div
          key={item.key}
          className="rounded-xl border border-border bg-card p-3.5"
        >
          <p className="text-xs font-medium text-muted-foreground">
            {item.label}
          </p>
          <p className="text-xl font-medium text-card-foreground mt-1.5">
            {data?.[item.key] ?? 0}
          </p>
        </div>
      ))}
    </div>
  </SummarySection>
);

export const SalaryBreakdownCard = ({
  grossSalary,
  totalEarnings,
  totalDeductions,
}) => {
  const rows = [
    {
      label: "Gross Salary",
      value: formatCurrency(grossSalary),
      valueClass: "font-medium text-card-foreground",
    },
    {
      label: "Total Earnings",
      value: `+ ${formatCurrency(totalEarnings)}`,
      valueClass: "font-medium text-success",
    },
    {
      label: "Total Deductions",
      value: `- ${formatCurrency(totalDeductions)}`,
      valueClass: "font-medium text-destructive",
    },
  ];

  return (
    <SummarySection title="Salary Breakdown">
      <div className="rounded-xl border border-border bg-card divide-y divide-border">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between px-4 py-3"
          >
            <span className="text-sm text-muted-foreground">{row.label}</span>
            <span className={`text-sm ${row.valueClass}`}>{row.value}</span>
          </div>
        ))}
      </div>
    </SummarySection>
  );
};

export const NetPayableBanner = ({ netSalary }) => (
  <div className="rounded-xl bg-primary px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
    <div>
      <p className="text-sm font-medium text-primary-foreground/90">
        Net Payable Amount
      </p>
      <p className="text-xs text-primary-foreground/70 mt-0.5">
        Final salary after deductions
      </p>
    </div>
    <p className="text-2xl font-medium text-primary-foreground tracking-tight">
      {formatCurrency(netSalary)}
    </p>
  </div>
);
