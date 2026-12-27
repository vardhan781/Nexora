import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import MainLayout from "./layout/MainLayout";
import Menus from "./pages/Menus";
import { Toaster } from "sonner";
import MenuRights from "./pages/MenuRights";
import Dashboard from "./pages/Dashboard";
import Roles from "./pages/Roles";
import Users from "./pages/Users";
import Departments from "./pages/Departments";
import Designations from "./pages/Designations";
import EmployeeTypes from "./pages/EmployeeTypes";
import EmployeeStatus from "./pages/EmployeeStatus";
import Employees from "./pages/Employees";
import Holiday from "./pages/Holiday";
import Shift from "./pages/Shift";
import RequestStatus from "./pages/RequestStatus";
import AttendanceStatus from "./pages/AttendanceStatus";
import LeaveTypes from "./pages/LeaveType";
import LeaveBalance from "./pages/LeaveBalance";
import MyRequest from "./pages/MyRequest";
import LeaveApproval from "./pages/LeaveApproval";
import PayrollSettings from "./pages/PayrollSettings";
import SalaryComponents from "./pages/SalaryComponents";
import EmployeeSalary from "./pages/EmployeeSalary";
import Payroll from "./pages/Payroll";
import TaskStatus from "./pages/TaskStatus";
import TaskPriority from "./pages/TaskPriority";
import Task from "./pages/Task";
import MyTask from "./pages/MyTask";
import LeadStatus from "./pages/LeadStatus";
import LeadSource from "./pages/LeadSource";
import Lead from "./pages/Lead";
import MyLead from "./pages/MyLead";
import ManageClients from "./pages/ManageClients";
import MyClients from "./pages/MyClients";
import Profile from "./pages/Profile";
import MyTimesheet from "./pages/MyTimesheet";
import TeamTimesheets from "./pages/TeamTimesheets";
import ProtectedRoute from "./components/ProtectedRoute";
import Unauthorized from "./pages/Unauthorized";
import HRReport from "./pages/reports/HRReports/HRReport";
import AttendanceReport from "./pages/reports/AttendanceReports/AttendanceReports";
import LeaveReport from "./pages/reports/LeaveReports/LeaveReport";
import TaskReport from "./pages/reports/TaskReports/TaskReport";
import CRMReport from "./pages/reports/CRMReports/CRMReport";
import PayrollReport from "./pages/reports/PayrollReports/PayrollReport";
import MyPayslips from "./pages/MyPayslips";
import ResetUserPassword from "./pages/ResetUserPassword";
import MyNotifications from "./pages/MyNotifications";

const App = () => {
  return (
    <>
      <Toaster position="top-center" />

      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Dashboard */}
        <Route
          path="/"
          element={
            <ProtectedRoute menuCode="DASHBOARD">
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Security */}
        <Route
          path="/security/menus"
          element={
            <ProtectedRoute menuCode="MENUS">
              <MainLayout>
                <Menus />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/security/menu-rights"
          element={
            <ProtectedRoute menuCode="MENU_RIGHTS">
              <MainLayout>
                <MenuRights />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/security/roles"
          element={
            <ProtectedRoute menuCode="ROLES">
              <MainLayout>
                <Roles />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/security/users"
          element={
            <ProtectedRoute menuCode="USERS">
              <MainLayout>
                <Users />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/security/reset-user-password"
          element={
            <ProtectedRoute menuCode="RESET_USER_PASSWORD">
              <MainLayout>
                <ResetUserPassword />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Masters */}
        <Route
          path="/masters/departments"
          element={
            <ProtectedRoute menuCode="DEPARTMENTS">
              <MainLayout>
                <Departments />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/designations"
          element={
            <ProtectedRoute menuCode="DESIGNATIONS">
              <MainLayout>
                <Designations />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/employee-types"
          element={
            <ProtectedRoute menuCode="EMPLOYEE_TYPES">
              <MainLayout>
                <EmployeeTypes />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/employee-status"
          element={
            <ProtectedRoute menuCode="EMPLOYEE_STATUS">
              <MainLayout>
                <EmployeeStatus />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/holiday"
          element={
            <ProtectedRoute menuCode="HOLIDAY">
              <MainLayout>
                <Holiday />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/shift"
          element={
            <ProtectedRoute menuCode="SHIFT">
              <MainLayout>
                <Shift />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/request-status"
          element={
            <ProtectedRoute menuCode="REQUEST_STATUS">
              <MainLayout>
                <RequestStatus />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/attendance-status"
          element={
            <ProtectedRoute menuCode="ATTENDANCE_STATUS">
              <MainLayout>
                <AttendanceStatus />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/leave-types"
          element={
            <ProtectedRoute menuCode="LEAVE_TYPES">
              <MainLayout>
                <LeaveTypes />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/payroll-settings"
          element={
            <ProtectedRoute menuCode="PAYROLL_SETTINGS">
              <MainLayout>
                <PayrollSettings />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/salary-components"
          element={
            <ProtectedRoute menuCode="SALARY_COMPONENTS">
              <MainLayout>
                <SalaryComponents />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/task-status"
          element={
            <ProtectedRoute menuCode="TASK_STATUS">
              <MainLayout>
                <TaskStatus />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/task-priority"
          element={
            <ProtectedRoute menuCode="TASK_PRIORITY">
              <MainLayout>
                <TaskPriority />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/lead-status"
          element={
            <ProtectedRoute menuCode="LEAD_STATUS">
              <MainLayout>
                <LeadStatus />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/lead-source"
          element={
            <ProtectedRoute menuCode="LEAD_SOURCE">
              <MainLayout>
                <LeadSource />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Employee Management */}
        <Route
          path="/manage/employees"
          element={
            <ProtectedRoute menuCode="EMPLOYEES">
              <MainLayout>
                <Employees />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage/leave-balance"
          element={
            <ProtectedRoute menuCode="LEAVE_BALANCES">
              <MainLayout>
                <LeaveBalance />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Leave */}
        <Route
          path="/leave/requests"
          element={
            <ProtectedRoute menuCode="MY_REQUESTS">
              <MainLayout>
                <MyRequest />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/leave/approvals"
          element={
            <ProtectedRoute menuCode="MY_APPROVALS">
              <MainLayout>
                <LeaveApproval />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Payroll */}
        <Route
          path="/payroll/employee-salary"
          element={
            <ProtectedRoute menuCode="EMPLOYEE_SALARY">
              <MainLayout>
                <EmployeeSalary />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/payroll/payroll"
          element={
            <ProtectedRoute menuCode="PAYROLL_SERVICE">
              <MainLayout>
                <Payroll />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/payroll/my-payslips"
          element={
            <ProtectedRoute menuCode="MY_PAYSLIPS">
              <MainLayout>
                <MyPayslips />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Tasks */}
        <Route
          path="/tasks/manage-tasks"
          element={
            <ProtectedRoute menuCode="MANAGE_TASKS">
              <MainLayout>
                <Task />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/tasks/my-tasks"
          element={
            <ProtectedRoute menuCode="MY_TASKS">
              <MainLayout>
                <MyTask />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* CRM */}
        <Route
          path="/crm/manage-leads"
          element={
            <ProtectedRoute menuCode="MANAGE_LEADS">
              <MainLayout>
                <Lead />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/crm/my-leads"
          element={
            <ProtectedRoute menuCode="MY_LEADS">
              <MainLayout>
                <MyLead />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Clients */}
        <Route
          path="/client/manage-clients"
          element={
            <ProtectedRoute menuCode="MANAGE_CLIENTS">
              <MainLayout>
                <ManageClients />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/client/my-clients"
          element={
            <ProtectedRoute menuCode="MY_CLIENTS">
              <MainLayout>
                <MyClients />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={
            <MainLayout>
              <Profile />
            </MainLayout>
          }
        />

        <Route
          path="/notifications"
          element={
            <MainLayout>
              <MyNotifications />
            </MainLayout>
          }
        />

        {/* Timesheet */}
        <Route
          path="/timesheet/my-timesheet"
          element={
            <ProtectedRoute menuCode="MY_TIMESHEET">
              <MainLayout>
                <MyTimesheet />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/timesheet/team-timesheets"
          element={
            <ProtectedRoute menuCode="TEAM_TIMESHEETS">
              <MainLayout>
                <TeamTimesheets />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Reports */}
        <Route
          path="/reports/hr"
          element={
            <ProtectedRoute menuCode="REPORTS_HR">
              <MainLayout>
                <HRReport />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/attendance"
          element={
            <ProtectedRoute menuCode="REPORTS_ATTENDANCE">
              <MainLayout>
                <AttendanceReport />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/leave"
          element={
            <ProtectedRoute menuCode="REPORTS_LEAVE">
              <MainLayout>
                <LeaveReport />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/tasks"
          element={
            <ProtectedRoute menuCode="REPORTS_TASKS">
              <MainLayout>
                <TaskReport />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/crm"
          element={
            <ProtectedRoute menuCode="REPORTS_CRM">
              <MainLayout>
                <CRMReport />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/payroll"
          element={
            <ProtectedRoute menuCode="REPORTS_PAYROLL">
              <MainLayout>
                <PayrollReport />
              </MainLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
};

export default App;
