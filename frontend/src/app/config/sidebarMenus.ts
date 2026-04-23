import {
  FiHome,
  FiClipboard,
  FiSearch,
  FiFolderPlus,
  FiUser,
  FiUsers,
  FiLayers,
  FiBookOpen,
  FiBarChart2,
  FiActivity,
  FiChevronRight,
  FiPieChart,
} from "react-icons/fi";


export const navItemAdmin = [
  { label: "Dashboard", to: "/admin/dashboard", icon: FiHome },
  { label: "Projects", to: "/admin/projects", icon: FiClipboard },
  { label: "Track Project", to: "/track-project", icon: FiSearch },
  { label: "Guide Activity", to: "/admin/guide-activity", icon: FiActivity },
  { label: "Student Activity", to: "/admin/student-activity", icon: FiBarChart2 },
  {
    label: "Reports",
    to: "/admin/reports",
    icon: FiPieChart,
    children: [
            { label: "Guide-wise Allocation", to: "/admin/reports/guide-wise-allocation", icon: FiChevronRight },
      // { label: "Guide Allocation", to: "/admin/reports/guide-allocation", icon: FiChevronRight },
      { label: "Guide Workload", to: "/admin/reports/guide-workload-capacity", icon: FiChevronRight },
      { label: "Project Phase", to: "/admin/reports/project-phase-status", icon: FiChevronRight },
      { label: "Project Completion", to: "/admin/reports/project-completion-status", icon: FiChevronRight },
      { label: "Students & Teams", to: "/admin/reports/students-team-members", icon: FiChevronRight },
      { label: "Manual Allocation", to: "/admin/reports/manual-allocation-by-guide", icon: FiChevronRight },
    ],
  },
  { label: "Guides", to: "/admin-guides", icon: FiUser },
  { label: "Students", to: "/admin/students", icon: FiUsers },
];


export const navIteGuide = [
  { label: "Dashboard", to: "/guide/dashboard", icon: FiHome },
  { label: "Track Project", to: "/track-project", icon: FiSearch },
  { label: "Allocated Projects", to: "/guide/allocatedprojects", icon: FiLayers },
  // { label: "Profile", to: "/guide/createprofile", icon: FiUser },
];


export const navStudent = [
  { label: "Dashboard", to: "/student/dashboard", icon: FiHome },
  { label: "Track Project", to: "/track-project", icon: FiSearch },
  { label: "Guides", to: "/student/guides", icon: FiBookOpen },
  { label: "Submit Project", to: "/student/projects/new", icon: FiFolderPlus },
  { label: "My Projects", to: "/student/projects", icon: FiClipboard },
  { label: "Progress Reports", to: "/student/progress-reports", icon: FiLayers },
];
