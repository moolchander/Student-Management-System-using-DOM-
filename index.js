var students = JSON.parse(localStorage.getItem("sms_students_db"));

if (students == null) {
  students = [];
  localStorage.setItem("sms_students_db", JSON.stringify(students));
}

var feeDatabase = JSON.parse(localStorage.getItem("sms_fees_db"));

if (feeDatabase == null) {
  feeDatabase = {};
  localStorage.setItem("sms_fees_db", JSON.stringify(feeDatabase));
}

function initApp() {
  updateAutoIdDisplay();
  checkExistingSession();
}

/* ==========================================================================
   TOAST NOTIFICATION SYSTEM
   ========================================================================== */

function showToast(message, type) {
  var toast = document.getElementById("toast-notification");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast-notification";
    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.right = "20px";
    toast.style.padding = "12px 24px";
    toast.style.borderRadius = "8px";
    toast.style.color = "#ffffff";
    toast.style.fontSize = "14px";
    toast.style.fontWeight = "500";
    toast.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.15)";
    toast.style.zIndex = "99999";
    toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    toast.style.opacity = "0";
    toast.style.transform = "translateY(20px)";
    document.body.appendChild(toast);
  }

  if (type === "error") {
    toast.style.backgroundColor = "#e53e3e";
  } else if (type === "warning") {
    toast.style.backgroundColor = "#dd6b20";
  } else {
    toast.style.backgroundColor = "#38a169";
  }

  toast.innerText = message;
  toast.style.display = "block";

  setTimeout(function () {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  }, 10);

  setTimeout(function () {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(20px)";
    setTimeout(function () {
      toast.style.display = "none";
    }, 300);
  }, 3000);
}

/* ==========================================================================
   HELPER FUNCTIONS & UI TOGGLES
   ========================================================================== */

function getCurrentMonthStr() {
  var today = new Date();
  var monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return monthNames[today.getMonth()] + " " + today.getFullYear();
}

function getNextStudentId() {
  if (students.length == 0) {
    return "STD1001";
  }

  var maxIdNum = 1000;
  for (var i = 0; i < students.length; i++) {
    var cleanIdStr = students[i].id.replace("STD", "");
    var num = parseInt(cleanIdStr);
    if (num > maxIdNum) {
      maxIdNum = num;
    }
  }
  return "STD" + (maxIdNum + 1);
}

function updateAutoIdDisplay() {
  var nextId = getNextStudentId();
  var signupField = document.getElementById("signup-autoid");
  var adminRegField = document.getElementById("admin-reg-autoid");

  if (signupField != null) {
    signupField.value = nextId;
  }
  if (adminRegField != null) {
    adminRegField.value = nextId;
  }
}

function toggleLoginFields() {
  var role = document.getElementById("login-role").value;
  var label = document.getElementById("login-id-label");
  var input = document.getElementById("login-id");

  if (role == "admin") {
    label.innerHTML = "Admin Username";
    input.placeholder = "e.g. admin";
  } else {
    label.innerHTML = "Student ID";
    input.placeholder = "e.g. STD1001";
  }
}

function showAuthSubForm(formName) {
  document.getElementById("form-login-box").classList.add("hidden");
  document.getElementById("form-signup-box").classList.add("hidden");
  document.getElementById("form-reset-box").classList.add("hidden");

  if (formName == "login") {
    document.getElementById("form-login-box").classList.remove("hidden");
  } else if (formName == "signup") {
    updateAutoIdDisplay();
    document.getElementById("form-signup-box").classList.remove("hidden");
  } else if (formName == "reset") {
    document.getElementById("form-reset-box").classList.remove("hidden");
    document.getElementById("form-reset-step1").classList.remove("hidden");
    document.getElementById("form-reset-step2").classList.add("hidden");
  }
}

/*    AUTHENTICATION & SESSION LOGIC    */

function handleLoginSubmit(event) {
  event.preventDefault();
  var role = document.getElementById("login-role").value;
  var idInput = document.getElementById("login-id").value;
  var passInput = document.getElementById("login-password").value;

  if (role == "admin") {
    if (idInput == "admin" && passInput == "admin123") {
      var adminSession = { role: "admin", username: "admin" };
      localStorage.setItem("sms_current_user", JSON.stringify(adminSession));
      showToast("Welcome Back, Admin!", "success");
      loadAdminDashboard();
    } else {
      showToast("Invalid Admin credentials!", "error");
    }
  } else {
    var foundStudent = null;
    for (var i = 0; i < students.length; i++) {
      if (
        students[i].id.toLowerCase() == idInput.toLowerCase() &&
        students[i].password == passInput
      ) {
        foundStudent = students[i];
        break;
      }
    }

    if (foundStudent != null) {
      var studentSession = { role: "student", id: foundStudent.id };
      localStorage.setItem("sms_current_user", JSON.stringify(studentSession));
      showToast("Welcome, " + foundStudent.fullName + "!", "success");
      loadStudentDashboard(foundStudent.id);
    } else {
      showToast("Invalid Student ID or Password!", "error");
    }
  }
}

function checkExistingSession() {
  var sessionData = JSON.parse(localStorage.getItem("sms_current_user"));
  if (sessionData != null) {
    if (sessionData.role == "admin") {
      loadAdminDashboard();
    } else if (sessionData.role == "student") {
      loadStudentDashboard(sessionData.id);
    }
  }
}

function handleLogout() {
  localStorage.removeItem("sms_current_user");
  document.getElementById("panel-admin").classList.add("hidden");
  document.getElementById("panel-student").classList.add("hidden");
  document.getElementById("panel-auth").classList.remove("hidden");
  showAuthSubForm("login");
  showToast("Logged out successfully.", "success");
}

/* 
   SELF-REGISTRATION & FORGOT PASSWORD
    */

function handleStudentSelfSignup(event) {
  event.preventDefault();
  var pass = document.getElementById("signup-password").value;
  var confirmPass = document.getElementById("signup-confirmpassword").value;

  if (pass != confirmPass) {
    showToast("Passwords do not match!", "error");
    return;
  }

  var newId = getNextStudentId();
  var today = new Date();
  var dateString =
    today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate();

  var newStudent = {
    id: newId,
    fullName: document.getElementById("signup-fullname").value,
    grade: document.getElementById("signup-grade").value,
    dob: document.getElementById("signup-dob").value,
    gender: document.getElementById("signup-gender").value,
    joinDate: dateString,
    registrationDate: dateString,
    password: pass,
  };

  students.push(newStudent);
  localStorage.setItem("sms_students_db", JSON.stringify(students));

  // Initialize fee status as Unpaid/Pending by default
  var currentMonth = getCurrentMonthStr();
  if (feeDatabase[currentMonth] == null) {
    feeDatabase[currentMonth] = {};
  }
  feeDatabase[currentMonth][newId] = { status: "Pending", amount: 150 };
  localStorage.setItem("sms_fees_db", JSON.stringify(feeDatabase));

  showToast("Account created! Your Student ID is: " + newId, "success");
  showAuthSubForm("login");
}

var tempResetCode = "";
var activeResetId = "";

function handleRequestResetCode(event) {
  event.preventDefault();
  var idInput = document.getElementById("reset-id").value;
  var found = false;

  for (var i = 0; i < students.length; i++) {
    if (students[i].id.toLowerCase() == idInput.toLowerCase()) {
      activeResetId = students[i].id;
      found = true;
      break;
    }
  }

  if (!found) {
    showToast("Student ID not found!", "error");
    return;
  }

  tempResetCode = Math.floor(100000 + Math.random() * 900000).toString();

  document.getElementById("form-reset-step1").classList.add("hidden");
  document.getElementById("form-reset-step2").classList.remove("hidden");

  showToast("Verification Code: " + tempResetCode, "warning");
}

function handleVerifyAndChangePass(event) {
  event.preventDefault();
  var code = document.getElementById("reset-code").value;
  var newPass = document.getElementById("reset-new-pass").value;
  var confirmPass = document.getElementById("reset-confirm-pass").value;

  if (code != tempResetCode) {
    showToast("Incorrect verification code!", "error");
    return;
  }

  if (newPass != confirmPass) {
    showToast("Passwords do not match!", "error");
    return;
  }

  for (var i = 0; i < students.length; i++) {
    if (students[i].id == activeResetId) {
      students[i].password = newPass;
      break;
    }
  }

  localStorage.setItem("sms_students_db", JSON.stringify(students));
  showToast("Password reset! Log in with your new password.", "success");
  showAuthSubForm("login");
}

/* ==========================================================================
   ADMIN DASHBOARD LOGIC
   ========================================================================== */

function loadAdminDashboard() {
  document.getElementById("panel-auth").classList.add("hidden");
  document.getElementById("panel-student").classList.add("hidden");
  document.getElementById("panel-admin").classList.remove("hidden");

  switchAdminTab("students");
}

function switchAdminTab(tabName) {
  document.getElementById("admin-tab-students").classList.add("hidden");
  document.getElementById("admin-tab-register").classList.add("hidden");
  document.getElementById("admin-tab-fees").classList.add("hidden");

  document.getElementById("nav-admin-students").classList.remove("active");
  document.getElementById("nav-admin-register").classList.remove("active");
  document.getElementById("nav-admin-fees").classList.remove("active");

  document.getElementById("admin-tab-" + tabName).classList.remove("hidden");
  document.getElementById("nav-admin-" + tabName).classList.add("active");

  if (tabName == "students") {
    renderAdminStudentDirectory();
  } else if (tabName == "register") {
    updateAutoIdDisplay();
  } else if (tabName == "fees") {
    renderAdminFeeDashboard();
  }
}

function renderAdminStudentDirectory() {
  var searchQuery = document.getElementById("admin-search-input").value.toLowerCase();
  var sortBy = document.getElementById("admin-sort-select").value;
  var tbody = document.getElementById("admin-students-tbody");

  var currentMonth = getCurrentMonthStr();
  var monthFees = feeDatabase[currentMonth];
  if (monthFees == null) {
    monthFees = {};
  }

  var filteredList = [];
  for (var i = 0; i < students.length; i++) {
    var s = students[i];
    if (
      searchQuery == "" ||
      s.fullName.toLowerCase().indexOf(searchQuery) != -1 ||
      s.id.toLowerCase().indexOf(searchQuery) != -1
    ) {
      filteredList.push(s);
    }
  }

  for (var i = 0; i < filteredList.length - 1; i++) {
    for (var j = i + 1; j < filteredList.length; j++) {
      var condition = false;
      if (sortBy == "fullName") {
        condition = filteredList[i].fullName > filteredList[j].fullName;
      } else if (sortBy == "grade") {
        condition = filteredList[i].grade > filteredList[j].grade;
      } else {
        condition = filteredList[i].id > filteredList[j].id;
      }

      if (condition) {
        var temp = filteredList[i];
        filteredList[i] = filteredList[j];
        filteredList[j] = temp;
      }
    }
  }

  tbody.innerHTML = "";

  if (filteredList.length == 0) {
    tbody.innerHTML =
      '<tr><td colspan="7" style="text-align:center;">No student records found.</td></tr>';
    return;
  }

  for (var i = 0; i < filteredList.length; i++) {
    var st = filteredList[i];
    var feeInfo = monthFees[st.id];

    var isPaid = feeInfo != null && feeInfo.status == "Paid";
    var statusHtml = isPaid
      ? '<span class="badge badge-success">Paid</span>'
      : '<span class="badge badge-warning">Unpaid</span>';

    var payBtnText = isPaid ? "Mark Unpaid" : "Pay Fee";
    var payBtnClass = isPaid ? "btn-warning" : "btn-success";

    var rowHtml =
      "<tr>" +
      "<td><strong>" +
      st.id +
      "</strong></td>" +
      "<td>" +
      st.fullName +
      "</td>" +
      "<td>" +
      st.grade +
      "</td>" +
      "<td>2000</td>" +
      "<td>" +
      statusHtml +
      "</td>" +
      "<td>" +
      (st.registrationDate || "-") +
      "</td>" +
      "<td>" +
      '<button class="btn ' +
      payBtnClass +
      ' btn-sm" onclick="toggleFeeStatus(\'' +
      st.id +
      "')\">" +
      payBtnText +
      "</button> " +
      '<button class="btn btn-secondary btn-sm" onclick="openEditModal(\'' +
      st.id +
      "')\">Edit</button> " +
      '<button class="btn btn-danger btn-sm" onclick="deleteStudent(\'' +
      st.id +
      "')\">Delete</button>" +
      "</td>" +
      "</tr>";

    tbody.innerHTML += rowHtml;
  }
}

function handleSearchInput(value) {
  renderAdminStudentDirectory();
}

function handleSortChange(value) {
  renderAdminStudentDirectory();
}

function handleAdminRegisterSubmit(event) {
  event.preventDefault();
  var pass = document.getElementById("admin-reg-password").value;
  var confirmPass = document.getElementById("admin-reg-confirmpassword").value;

  if (pass != confirmPass) {
    showToast("Passwords do not match!", "error");
    return;
  }

  var newId = getNextStudentId();
  var today = new Date();
  var dateString =
    today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate();

  var newStudent = {
    id: newId,
    fullName: document.getElementById("admin-reg-fullname").value,
    grade: document.getElementById("admin-reg-grade").value,
    dob: document.getElementById("admin-reg-dob").value,
    gender: document.getElementById("admin-reg-gender").value,
    joinDate: document.getElementById("admin-reg-joindate").value,
    registrationDate: dateString,
    password: pass,
  };

  students.push(newStudent);
  localStorage.setItem("sms_students_db", JSON.stringify(students));

  // Default status is set to Unpaid/Pending
  var currentMonth = getCurrentMonthStr();
  if (feeDatabase[currentMonth] == null) {
    feeDatabase[currentMonth] = {};
  }
  feeDatabase[currentMonth][newId] = { status: "Pending", amount: 150 };
  localStorage.setItem("sms_fees_db", JSON.stringify(feeDatabase));

  showToast("Student Registered Successfully!", "success");
  event.target.reset();
  switchAdminTab("students");
}

function deleteStudent(studentId) {
  if (!confirm("Are you sure you want to delete student " + studentId + "?")) {
    return;
  }

  var updatedList = [];
  for (var i = 0; i < students.length; i++) {
    if (students[i].id != studentId) {
      updatedList.push(students[i]);
    }
  }

  students = updatedList;
  localStorage.setItem("sms_students_db", JSON.stringify(students));

  showToast("Student " + studentId + " deleted successfully.", "success");
  renderAdminStudentDirectory();
}

function toggleFeeStatus(studentId) {
  var currentMonth = getCurrentMonthStr();

  if (feeDatabase[currentMonth] == null) {
    feeDatabase[currentMonth] = {};
  }

  var record = feeDatabase[currentMonth][studentId];
  var newStatus = "Paid";

  if (record != null && record.status == "Paid") {
    newStatus = "Pending";
  }

  feeDatabase[currentMonth][studentId] = {
    status: newStatus,
    amount: 150,
  };

  localStorage.setItem("sms_fees_db", JSON.stringify(feeDatabase));

  var msg =
    newStatus == "Paid"
      ? "Fee marked as Paid for " + studentId
      : "Fee marked as Unpaid for " + studentId;
  showToast(msg, "success");

  renderAdminStudentDirectory();
}

function renderAdminFeeDashboard() {
  var currentMonth = getCurrentMonthStr();
  document.getElementById("admin-fee-month").innerHTML = currentMonth;

  var monthFees = feeDatabase[currentMonth];
  if (monthFees == null) {
    monthFees = {};
  }

  var total = students.length;
  var paidCount = 0;
  var pendingCount = 0;

  for (var i = 0; i < students.length; i++) {
    var id = students[i].id;
    if (monthFees[id] != null && monthFees[id].status == "Paid") {
      paidCount++;
    } else {
      pendingCount++;
    }
  }

  document.getElementById("stat-total").innerHTML = total;
  document.getElementById("stat-paid").innerHTML = paidCount;
  document.getElementById("stat-pending").innerHTML = pendingCount;
}

/* ==========================================================================
   EDIT STUDENT MODAL
   ========================================================================== */

function openEditModal(studentId) {
  var target = null;
  for (var i = 0; i < students.length; i++) {
    if (students[i].id == studentId) {
      target = students[i];
      break;
    }
  }

  if (target == null) return;

  var html =
    '<div class="modal-card">' +
    "<h3>Edit Student: " +
    target.id +
    "</h3><br>" +
    '<div class="form-group"><label>Full Name</label><input type="text" id="edit-fullname" value="' +
    target.fullName +
    '"></div>' +
    '<div class="form-group"><label>Grade</label><input type="text" id="edit-grade" value="' +
    target.grade +
    '"></div>' +
    '<div class="modal-footer">' +
    '<button class="btn btn-secondary" onclick="closeModal()">Cancel</button> ' +
    '<button class="btn btn-primary" onclick="saveEditedStudent(\'' +
    target.id +
    "')\">Save</button>" +
    "</div>" +
    "</div>";

  document.getElementById("modal-container").innerHTML = html;
  document.getElementById("modal-overlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-overlay").classList.add("hidden");
  document.getElementById("modal-container").innerHTML = "";
}

function saveEditedStudent(studentId) {
  var newName = document.getElementById("edit-fullname").value;
  var newGrade = document.getElementById("edit-grade").value;

  for (var i = 0; i < students.length; i++) {
    if (students[i].id == studentId) {
      students[i].fullName = newName;
      students[i].grade = newGrade;
      break;
    }
  }

  localStorage.setItem("sms_students_db", JSON.stringify(students));
  showToast("Student info updated!", "success");
  closeModal();
  renderAdminStudentDirectory();
}

/* 
   STUDENT DASHBOARD LOGIC
    */

function loadStudentDashboard(studentId) {
  document.getElementById("panel-auth").classList.add("hidden");
  document.getElementById("panel-admin").classList.add("hidden");
  document.getElementById("panel-student").classList.remove("hidden");

  switchStudentTab("profile");
}

function switchStudentTab(tabName) {
  document.getElementById("student-tab-profile").classList.add("hidden");
  document.getElementById("student-tab-myfees").classList.add("hidden");
  document.getElementById("student-tab-changepass").classList.add("hidden");

  document.getElementById("nav-student-profile").classList.remove("active");
  document.getElementById("nav-student-myfees").classList.remove("active");
  document.getElementById("nav-student-changepass").classList.remove("active");

  document.getElementById("student-tab-" + tabName).classList.remove("hidden");
  document.getElementById("nav-student-" + tabName).classList.add("active");

  var sessionData = JSON.parse(localStorage.getItem("sms_current_user"));
  if (sessionData == null || sessionData.id == null) return;

  if (tabName == "profile") {
    renderStudentProfile(sessionData.id);
  } else if (tabName == "myfees") {
    renderStudentFeeHistory(sessionData.id);
  }
}

function renderStudentProfile(studentId) {
  var st = null;
  for (var i = 0; i < students.length; i++) {
    if (students[i].id == studentId) {
      st = students[i];
      break;
    }
  }

  if (st == null) return;

  document.getElementById("sp-id").innerHTML = st.id;
  document.getElementById("sp-fullname").innerHTML = st.fullName;
  document.getElementById("sp-grade").innerHTML = st.grade;
  document.getElementById("sp-dob").innerHTML = st.dob || "N/A";
  document.getElementById("sp-gender").innerHTML = st.gender || "N/A";
  document.getElementById("sp-joindate").innerHTML = st.joinDate || "N/A";
  document.getElementById("sp-regdate").innerHTML =
    st.registrationDate || "N/A";
}

function renderStudentFeeHistory(studentId) {
  var tbody = document.getElementById("student-fee-tbody");
  tbody.innerHTML = "";

  var currentMonth = getCurrentMonthStr();
  var monthFees = feeDatabase[currentMonth];
  var isPaid =
    monthFees != null &&
    monthFees[studentId] != null &&
    monthFees[studentId].status == "Paid";

  var badgeHtml = isPaid
    ? '<span class="badge badge-success">Paid</span>'
    : '<span class="badge badge-warning">Unpaid</span>';

  var rowHtml =
    "<tr>" +
    "<td>" +
    currentMonth +
    "</td>" +
    "<td>$150</td>" +
    "<td>" +
    badgeHtml +
    "</td>" +
    "</tr>";

  tbody.innerHTML = rowHtml;
}

function handleChangePasswordSubmit(event) {
  event.preventDefault();
  var currentPass = document.getElementById("spass-current").value;
  var newPass = document.getElementById("spass-new").value;
  var confirmPass = document.getElementById("spass-confirm").value;

  var sessionData = JSON.parse(localStorage.getItem("sms_current_user"));
  if (sessionData == null) return;

  var targetIndex = -1;
  for (var i = 0; i < students.length; i++) {
    if (students[i].id == sessionData.id) {
      targetIndex = i;
      break;
    }
  }

  if (targetIndex == -1) return;

  if (students[targetIndex].password != currentPass) {
    showToast("Current password is incorrect!", "error");
    return;
  }

  if (newPass != confirmPass) {
    showToast("New passwords do not match!", "error");
    return;
  }

  students[targetIndex].password = newPass;
  localStorage.setItem("sms_students_db", JSON.stringify(students));

  showToast("Password updated successfully!", "success");
  event.target.reset();
}
