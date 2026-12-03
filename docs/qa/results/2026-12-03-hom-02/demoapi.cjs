"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/demo/demo-api.ts
var demo_api_exports = {};
__export(demo_api_exports, {
  DEMO_MARKER: () => DEMO_MARKER,
  createDemoApi: () => createDemoApi
});
module.exports = __toCommonJS(demo_api_exports);

// src/testing/fixtures/ad-search.request.json
var ad_search_request_default = { userName: "testuser", email: null, position: null, department: null };

// src/testing/fixtures/ad-search.response.json
var ad_search_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  message: "Success",
  data: [{
    username: "Testuser",
    fullName: "Test User",
    firstName: "Test",
    lastName: "User",
    email: "test.user@example.test",
    phoneNo: "5743",
    checkPwd: null,
    department: "Example Dept",
    position: "Tester",
    managers: [{ name: "Manager One" }, { name: "Manager Two" }]
  }]
};

// src/testing/fixtures/add-consent-accept.request.json
var add_consent_accept_request_default = { username: "Testuser", consentId: 1, acceptedFlag: "Y", acceptedDate: "2026-01-01T03:00:00.000Z" };

// src/testing/fixtures/add-menu-screen.request.json
var add_menu_screen_request_default = {
  systemId: "00000000-0000-4000-8000-000000000001",
  functional: "[add,view,edit]",
  screenName: "Example Screen",
  description: "Example",
  url: "/screen-1",
  imageId: 2,
  status: "Active"
};

// src/testing/fixtures/add-role.request.json
var add_role_request_default = {
  systemId: "00000000-0000-4000-8000-000000000001",
  roleName: "Example Role",
  description: "Example",
  status: "Active",
  menus: [
    { sortOrder: 1, imageGroupId: 161, menuId: 122, permission: "[view]" },
    {
      sortOrder: 2,
      imageGroupId: 69,
      groupName: "Group A",
      groupMenus: [{ sortOrder: 3, imageGroupId: 2, menuId: 1, permission: "[add,view]" }]
    }
  ]
};

// src/testing/fixtures/add-system-to-system.request.json
var add_system_to_system_request_default = { sourceSystemUUId: "00000000-0000-4000-8000-000000000001", targetSystemUUId: "00000000-0000-4000-8000-000000000002", accessTokenTime: 30, status: "Active" };

// src/testing/fixtures/add-system.request.json
var add_system_request_default = {
  type: "Web Application",
  systemName: "Example System A",
  description: "Example",
  url: "https://system-a.example.test/",
  ownerName: "Test Owner",
  imageId: 1,
  status: "Active",
  accessTokenTime: 30,
  refreshTokenTime: 60
};

// src/testing/fixtures/add-user.request.json
var add_user_request_default = {
  username: "Testuser",
  firstname: "Test",
  lastname: "User",
  fullName: "Test User",
  email: "test.user@example.test",
  department: "Example Dept",
  position: "Tester",
  phoneNo: "5743",
  uamRoleId: 1,
  isSuperAdmin: false,
  status: "Active",
  manager: "[Manager One,Manager Two]",
  systemRoles: [{ userSystemId: null, systemId: "00000000-0000-4000-8000-000000000001", systemName: "Example System A", roleId: 108, roleName: "Example Role" }]
};

// src/testing/fixtures/audit-trails-report.request.json
var audit_trails_report_request_default = { systemId: "00000000-0000-4000-8000-000000000001", department: null, dateFrom: "2026-01-01T00:00:00", dateTo: "2026-01-10T00:00:00" };

// src/testing/fixtures/consent-last-version.response.json
var consent_last_version_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  message: "Success",
  data: {
    id: 1,
    name: "PDPA",
    title: "<p>Consent title</p>",
    description: "<p>Consent body</p>",
    version: "1.0",
    effectiveDate: "2025-01-01T00:00:00",
    status: "Active",
    createdDate: "2025-01-01T00:00:00",
    createdBy: "System",
    updatedDate: "2025-01-01T00:00:00",
    updatedBy: "System"
  }
};

// src/testing/fixtures/envelope-already-existed.json
var envelope_already_existed_default = { status: "IP-E-0001", statusCode: "40301", message: "Already existed", data: null };

// src/testing/fixtures/envelope-success.json
var envelope_success_default = { status: "IP-S-0001", statusCode: "20000", message: "Success", data: true };

// src/testing/fixtures/general-data-function.response.json
var general_data_function_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  message: "Success",
  data: [
    { id: 1, type: "Function", value: "add", remark: "Add", createdDate: "2025-01-15T13:30:50.06", createdBy: "System", updatedDate: "2025-01-15T13:30:50.06", updatedBy: "System" },
    { id: 2, type: "Function", value: "view", remark: "View", createdDate: "2025-01-15T13:30:50.06", createdBy: "System", updatedDate: "2025-01-15T13:30:50.06", updatedBy: "System" },
    { id: 3, type: "Function", value: "edit", remark: "Edit", createdDate: "2025-01-15T13:30:50.06", createdBy: "System", updatedDate: "2025-01-15T13:30:50.06", updatedBy: "System" }
  ]
};

// src/testing/fixtures/get-all-roles.response.json
var get_all_roles_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  message: "Success",
  data: [
    {
      id: 108,
      systemId: "00000000-0000-4000-8000-000000000001",
      roleName: "Example Role",
      status: "Active",
      description: "Example",
      createdDate: "2025-01-16T15:17:14.63",
      createdBy: "System",
      updatedDate: "2025-02-11T10:59:30.85",
      updatedBy: "System",
      systemName: "Example System A"
    }
  ]
};

// src/testing/fixtures/get-all-systems.response.json
var get_all_systems_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  message: "Success",
  data: [
    {
      id: 1,
      createdDate: "2025-01-15T13:30:50.06",
      systemId: "00000000-0000-4000-8000-000000000001",
      systemName: "Example System A",
      type: "Web Application",
      description: "Example",
      imageId: 1,
      url: "https://system-a.example.test/",
      authenrizationType: "JWT",
      ownerName: "Test Owner",
      accessTokenTime: 30,
      refreshTokenTime: 60,
      status: "Active",
      createdBy: "System",
      updatedDate: "2025-01-15T15:52:55.393",
      updatedBy: "System",
      icon: "PHN2Zy8+"
    }
  ]
};

// src/testing/fixtures/get-all-users.response.json
var get_all_users_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  message: "Success",
  data: [
    {
      id: 1,
      username: "Testuser",
      fullname: "Test User",
      firstname: "Test",
      lastname: "User",
      email: "test.user@example.test",
      department: "Example Dept",
      position: "Tester",
      phoneNo: null,
      isSuperAdmin: false,
      status: "Active",
      uamRoleId: 1,
      createdDate: "2025-01-13T00:00:00",
      createdBy: "admin",
      updatedDate: "2025-01-30T07:16:30.263",
      updatedBy: "Testuser",
      roleName: null,
      uamRole: ""
    },
    {
      id: 2,
      username: "Seconduser",
      fullname: "Second User",
      firstname: "Second",
      lastname: "User",
      email: "second.user@example.test",
      department: "Example Dept",
      position: "Analyst",
      phoneNo: "5911",
      isSuperAdmin: true,
      status: "Active",
      uamRoleId: 2,
      createdDate: "2025-01-14T00:00:00",
      createdBy: "admin",
      updatedDate: "2025-01-22T07:07:21.313",
      updatedBy: "Seconduser",
      roleName: null,
      uamRole: ""
    }
  ]
};

// src/testing/fixtures/get-role-menu-by-role-id.response.json
var get_role_menu_by_role_id_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  message: "Success",
  data: [
    {
      id: 69,
      roleId: 108,
      roleMenuId: 2,
      menuId: 0,
      parentId: 0,
      groupName: "Group A",
      screenName: null,
      sortOrder: 2,
      permission: null,
      functional: null,
      imageGroupId: 69,
      createdDate: "2025-01-16T15:17:14.63",
      createdBy: "System",
      updatedDate: "2025-01-16T15:17:14.63",
      updatedBy: "System",
      groupMenus: [
        {
          id: 70,
          roleId: 108,
          roleMenuId: 3,
          menuId: 1,
          parentId: 2,
          groupName: null,
          screenName: "Example Screen",
          sortOrder: 3,
          permission: "[add,view]",
          functional: "[add,view,edit]",
          imageGroupId: 2,
          createdDate: "2025-01-16T15:17:14.63",
          createdBy: "System",
          updatedDate: "2025-01-16T15:17:14.63",
          updatedBy: "System",
          groupMenus: []
        }
      ]
    }
  ]
};

// src/testing/fixtures/get-user-by-id.response.json
var get_user_by_id_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  message: "Success",
  data: {
    id: 1,
    username: "Testuser",
    fullname: "Test User",
    firstname: "Test",
    lastname: "User",
    email: "test.user@example.test",
    department: "Example Dept",
    position: "Tester",
    phoneNo: "5743",
    isSuperAdmin: true,
    status: "Active",
    uamRoleId: 1,
    uamRoleName: "ADMIN",
    manager: "[Manager One,Manager Two]",
    systemRoles: [{ userSystemId: 12, systemId: "00000000-0000-4000-8000-000000000001", systemName: "Example System A", roleId: 108, roleName: "Example Role" }],
    createdDate: "2025-01-13T00:00:00",
    createdBy: "admin",
    updatedDate: "2025-01-30T07:16:30.263",
    updatedBy: "Testuser"
  }
};

// src/testing/fixtures/login.request.json
var login_request_default = { Username: "Testuser", Password: "example-password", SystemId: "00000000-0000-4000-8000-0000000000c1" };

// src/testing/fixtures/login.response.json
var login_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  messageType: "Success",
  message: "Success",
  data: { result: {
    sessionId: "example-session-id",
    isConsent: true,
    userProfile: {
      userId: 1,
      userName: "Testuser",
      firstName: "Test",
      lastName: "User",
      position: "Tester",
      uamRole: "ADMIN",
      systemAdmin: true,
      userType: "AD"
    }
  } }
};

// src/testing/fixtures/menu-screens-by-system-id.response.json
var menu_screens_by_system_id_response_default = {
  status: "IP-S-0001",
  statusCode: "20000",
  message: "Success",
  data: [
    {
      id: 1,
      systemId: "00000000-0000-4000-8000-000000000001",
      screenName: "Example Screen",
      url: "/screen-1",
      status: "Active",
      functional: "[add,view,edit]",
      description: "Example",
      imageId: 2,
      createdDate: "2025-01-16T15:17:14.63",
      createdBy: "System",
      updatedDate: "2025-02-11T10:59:30.85",
      updatedBy: "System",
      systemName: "Example System A",
      image: "PHN2Zy8+"
    }
  ]
};

// src/testing/fixtures/update-menu-screen.request.json
var update_menu_screen_request_default = {
  id: 1,
  systemId: "00000000-0000-4000-8000-000000000001",
  functional: "[add,view]",
  screenName: "Example Screen",
  description: "Example",
  url: "/screen-1",
  imageId: 2,
  status: "Inactive"
};

// src/testing/fixtures/update-role.request.json
var update_role_request_default = {
  id: 108,
  systemId: "00000000-0000-4000-8000-000000000001",
  roleName: "Example Role",
  description: "Example",
  status: "Inactive",
  menus: [{ sortOrder: 1, imageGroupId: 161, roleId: 108, roleMenuId: 1, parentId: 0, menuId: 122, permission: "[view]" }]
};

// src/testing/fixtures/update-system-to-system.request.json
var update_system_to_system_request_default = { id: 5, sourceSystemUUId: "00000000-0000-4000-8000-000000000001", targetSystemUUId: "00000000-0000-4000-8000-000000000002", accessTokenTime: 30, status: "Inactive" };

// src/testing/fixtures/update-system.request.json
var update_system_request_default = {
  id: 1,
  systemId: "00000000-0000-4000-8000-000000000001",
  type: "Web Application",
  systemName: "Example System A",
  description: "Example",
  url: "https://system-a.example.test/",
  ownerName: "Test Owner",
  imageId: 1,
  status: "Inactive",
  accessTokenTime: 30,
  refreshTokenTime: 60,
  createdDate: "2025-01-15T13:30:50.06",
  createdBy: "System",
  updatedDate: "2025-01-15T15:52:55.393",
  updatedBy: "System"
};

// src/testing/fixtures/update-user.request.json
var update_user_request_default = {
  username: "Testuser",
  firstname: "Test",
  lastname: "User",
  fullName: "Test User",
  email: "test.user@example.test",
  department: "Example Dept",
  position: "Tester",
  phoneNo: "5743",
  uamRoleId: 1,
  isSuperAdmin: false,
  status: "Inactive",
  manager: "[]",
  systemRoles: [{ userSystemId: 12, systemId: "00000000-0000-4000-8000-000000000001", systemName: "Example System A", roleId: 108, roleName: "Example Role" }]
};

// src/testing/fixtures/index.ts
var fixtures = {
  "ad-search.request": ad_search_request_default,
  "ad-search.response": ad_search_response_default,
  "add-consent-accept.request": add_consent_accept_request_default,
  "add-menu-screen.request": add_menu_screen_request_default,
  "add-role.request": add_role_request_default,
  "add-system-to-system.request": add_system_to_system_request_default,
  "add-system.request": add_system_request_default,
  "add-user.request": add_user_request_default,
  "audit-trails-report.request": audit_trails_report_request_default,
  "consent-last-version.response": consent_last_version_response_default,
  "envelope-already-existed": envelope_already_existed_default,
  "envelope-success": envelope_success_default,
  "general-data-function.response": general_data_function_response_default,
  "get-all-roles.response": get_all_roles_response_default,
  "get-all-systems.response": get_all_systems_response_default,
  "get-all-users.response": get_all_users_response_default,
  "get-role-menu-by-role-id.response": get_role_menu_by_role_id_response_default,
  "get-user-by-id.response": get_user_by_id_response_default,
  "login.request": login_request_default,
  "login.response": login_response_default,
  "menu-screens-by-system-id.response": menu_screens_by_system_id_response_default,
  "update-menu-screen.request": update_menu_screen_request_default,
  "update-role.request": update_role_request_default,
  "update-system-to-system.request": update_system_to_system_request_default,
  "update-system.request": update_system_request_default,
  "update-user.request": update_user_request_default
};

// src/demo/demo-api.ts
var DEMO_MARKER = "__UAM_DEMO_MODE__";
var NOW = "2025-01-01T00:00:00";
var SYSTEM_A = "00000000-0000-4000-8000-000000000001";
var UAM_ROLES = ["ADMIN", "DEVELOPER", "AUDIT", "USER"].map((name, i) => ({
  id: i + 1,
  name,
  status: "Active",
  description: `${name} (demo)`,
  createdDate: NOW,
  createdBy: "System",
  updatedDate: NOW,
  updatedBy: "System"
}));
var DEMO_ACCOUNTS = {
  "admin.user": 1,
  "dev.user": 2,
  "audit.user": 3,
  "plain.user": 4,
  "super.user": 1
};
var clone = (v) => JSON.parse(JSON.stringify(v));
var envelope = (statusCode, data, message = "Success") => ({
  status: statusCode.startsWith("2") ? "IP-S-0001" : "IP-E-0001",
  statusCode,
  message,
  data
});
var ok = (data, code = "20000") => ({
  status: 200,
  body: envelope(code, data)
});
var fail = (code, message) => ({
  status: 200,
  body: envelope(code, null, message)
});
function seed() {
  const systems = [
    ...clone(fixtures["get-all-systems.response"].data),
    ...["B", "C", "D"].map((s, i) => ({
      ...clone(fixtures["get-all-systems.response"].data[0]),
      id: i + 2,
      systemId: `00000000-0000-4000-8000-00000000000${i + 2}`,
      systemName: `Example System ${s}`,
      url: `https://system-${s.toLowerCase()}.example.test/`,
      imageId: i + 2
    }))
  ];
  const roles = [
    ...clone(fixtures["get-all-roles.response"].data),
    ...systems.slice(1).map((s, i) => ({
      ...clone(fixtures["get-all-roles.response"].data[0]),
      id: 109 + i,
      systemId: s["systemId"],
      systemName: s["systemName"],
      roleName: `Example Role ${i + 2}`
    }))
  ];
  const base = clone(fixtures["get-all-users.response"].data[0]);
  const users = Object.entries(DEMO_ACCOUNTS).map(([username, uamRoleId], i) => ({
    ...base,
    id: i + 1,
    username,
    fullname: `Demo ${username}`,
    firstname: "Demo",
    lastname: `User${i + 1}`,
    email: `${username}@example.test`,
    uamRoleId,
    uamRole: "",
    roleName: null,
    isSuperAdmin: username === "super.user",
    status: "Active"
  }));
  const departments = ["IT Center", "Claims", "Underwriting"];
  users.forEach((u, i) => {
    u["department"] = departments[i % departments.length];
    u["manager"] = "[Manager One,Manager Two]";
    u["systemRoles"] = [
      {
        userSystemId: 12 + i,
        systemId: SYSTEM_A,
        systemName: "Example System A",
        roleId: 108,
        roleName: "Example Role"
      }
    ];
  });
  const menus = systems.flatMap(
    (s, i) => ["Example Screen", "Report Screen"].map((screenName, j) => ({
      ...clone(fixtures["menu-screens-by-system-id.response"].data[0]),
      id: i * 2 + j + 1,
      systemId: s["systemId"],
      systemName: s["systemName"],
      screenName,
      url: `/screen-${i * 2 + j + 1}`,
      imageId: 2 + j,
      functional: j === 0 ? "[add,view,edit]" : "[view]"
    }))
  );
  const audit = {
    createdDate: NOW,
    createdBy: "System",
    updatedDate: NOW,
    updatedBy: "System",
    status: "Active",
    mode: "JWT"
  };
  const systemToSystem = [
    [0, 1],
    [1, 2]
  ].map(([a, b], i) => ({
    ...audit,
    id: i + 1,
    accessTokenTime: 30,
    sourceSystemUUId: systems[a]["systemId"],
    targetSystemUUId: systems[b]["systemId"],
    sourceSystemName: systems[a]["systemName"],
    targetSystemName: systems[b]["systemName"]
  }));
  const roleMenus = /* @__PURE__ */ new Map([
    [108, clone(fixtures["get-role-menu-by-role-id.response"].data)]
  ]);
  return { systems, roles, users, menus, systemToSystem, roleMenus, seq: 1e3 };
}
function nextId(store, rows) {
  return Math.max(store.seq, ...rows.map((r) => r.id)) + 1;
}
function stamp(row, isNew) {
  const now = (/* @__PURE__ */ new Date()).toISOString().slice(0, 19);
  return isNew ? { ...row, createdDate: now, createdBy: "demo", updatedDate: now, updatedBy: "demo" } : { ...row, updatedDate: now, updatedBy: "demo" };
}
var sameText = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
var byKey = (key) => (existing, incoming) => sameText(existing[key], incoming[key]);
var duplicate = (rows, isDup, body, exceptId) => rows.some((r) => r.id !== exceptId && isDup(r, body));
var uamRoleName = (id) => UAM_ROLES.find((r) => r.id === Number(id))?.name ?? "";
function addRow(rows, store, body, isDup) {
  if (duplicate(rows, isDup, body)) return fail("40301", "Already existed");
  const id = nextId(store, rows);
  rows.push(stamp({ ...body, id }, true));
  store.seq = id;
  return ok(true, "20100");
}
function updateRow(rows, id, body, isDup) {
  const i = rows.findIndex((r) => r.id === Number(id));
  if (i < 0) return fail("40401", "Not found");
  if (duplicate(rows, isDup, body, rows[i].id)) return fail("40301", "Already existed");
  rows[i] = stamp({ ...rows[i], ...body, id: rows[i].id }, false);
  return ok(true);
}
var isSuccess = (res) => res.body.statusCode.startsWith("2");
var samePair = (a, b) => sameText(a["sourceSystemUUId"], b["sourceSystemUUId"]) && sameText(a["targetSystemUUId"], b["targetSystemUUId"]);
var sameScreenInSystem = (a, b) => sameText(a["systemId"], b["systemId"]) && sameText(a["screenName"], b["screenName"]);
var sameRoleInSystem = (a, b) => sameText(a["systemId"], b["systemId"]) && sameText(a["roleName"], b["roleName"]);
var systemName = (store, systemId) => store.systems.find((s) => sameText(s["systemId"], systemId))?.["systemName"] ?? null;
function withSystemNames(store, body) {
  return {
    ...body,
    sourceSystemName: systemName(store, body["sourceSystemUUId"]),
    targetSystemName: systemName(store, body["targetSystemUUId"]),
    mode: "JWT"
  };
}
var withMenuSystemName = (store, body) => ({
  ...body,
  systemName: systemName(store, body["systemId"])
});
function listUser(user) {
  const { systemRoles, manager, ...row } = clone(user);
  void systemRoles;
  void manager;
  return row;
}
function userBody(store, body) {
  let next = store.seq + 100;
  const systemRoles = (body["systemRoles"] ?? []).map((r) => ({
    ...r,
    userSystemId: r["userSystemId"] ?? ++next
  }));
  store.seq = next;
  return { ...body, fullname: body["fullName"] ?? body["fullname"], systemRoles };
}
function buildRoleMenus(store, roleId, menus) {
  let roleMenuId = 0;
  const walk = (nodes, parentId) => nodes.map((n) => {
    const id = ++roleMenuId;
    const menu = store.menus.find((m) => m.id === n["menuId"]);
    return {
      id,
      roleId,
      roleMenuId: id,
      menuId: n["menuId"] ?? 0,
      parentId,
      groupName: n["groupName"] ?? null,
      screenName: menu?.["screenName"] ?? null,
      sortOrder: n["sortOrder"],
      permission: n["permission"] ?? null,
      functional: menu?.["functional"] ?? null,
      imageGroupId: n["imageGroupId"],
      createdDate: NOW,
      createdBy: "demo",
      updatedDate: NOW,
      updatedBy: "demo",
      groupMenus: walk(n["groupMenus"] ?? [], id)
    };
  });
  return walk(menus ?? [], 0);
}
function reportFile(title, rows) {
  const text = [
    `DEMO \u2014 synthetic data (${title}). Not an Excel file.`,
    ...rows.map((r) => r.join("	"))
  ].join("\n");
  return { status: 200, body: null, file: { text, type: "text/plain" } };
}
var routes = [
  {
    method: "POST",
    pattern: /v1\/auth\/login$/,
    open: true,
    run: ({ store, body }) => {
      const user = store.users.find(
        (u) => String(u["username"]).toLowerCase() === String(body["Username"] ?? "").toLowerCase()
      );
      if (!user) return fail("40101", "Unknown demo user");
      const result = clone(fixtures["login.response"].data.result);
      result.sessionId = `demo-session-${user.id}`;
      result.isConsent = true;
      result.userProfile = {
        ...result.userProfile,
        userId: user.id,
        userName: String(user["username"]),
        firstName: String(user["firstname"]),
        lastName: String(user["lastname"]),
        uamRole: uamRoleName(user["uamRoleId"]),
        systemAdmin: Boolean(user["isSuperAdmin"])
      };
      return ok({ result });
    }
  },
  { method: "POST", pattern: /v1\/auth\/logout$/, open: true, run: () => ok(true) },
  {
    method: "POST",
    pattern: /v1\/auth\/refresh-token$/,
    run: () => ok({ isValid: true, userName: "demo", userType: "AD" })
  },
  {
    method: "GET",
    pattern: /v1\/Consent\/get-consent-last-version$/,
    run: () => ok(clone(fixtures["consent-last-version.response"].data))
  },
  {
    method: "POST",
    pattern: /v1\/Consent\/add-user-consent-accept$/,
    save: true,
    run: () => ok(true, "20100")
  },
  {
    method: "GET",
    pattern: /v1\/Systems\/get-all-systems$/,
    run: ({ store }) => ok(clone(store.systems))
  },
  {
    method: "GET",
    pattern: /v1\/Systems\/get-systems$/,
    run: ({ store, query }) => {
      const id = query.get("systemId");
      return ok(clone(store.systems.filter((s) => !id || sameText(s["systemId"], id))));
    }
  },
  {
    method: "POST",
    pattern: /v1\/Systems\/add-system$/,
    save: true,
    run: ({ store, body }) => addRow(store.systems, store, { ...body, systemId: crypto.randomUUID() }, byKey("systemName"))
  },
  {
    method: "PUT",
    pattern: /v1\/Systems\/update-system$/,
    save: true,
    run: ({ store, body }) => updateRow(store.systems, body["id"], body, byKey("systemName"))
  },
  {
    method: "GET",
    pattern: /v1\/SystemToSystem\/get-all-system-to-system$/,
    run: ({ store }) => ok(clone(store.systemToSystem))
  },
  {
    method: "GET",
    pattern: /v1\/SystemToSystem\/get-system-to-system-by-id$/,
    run: ({ store, query }) => {
      const row = store.systemToSystem.find((r) => r.id === Number(query.get("id")));
      return row ? ok(clone(row)) : fail("40401", "Not found");
    }
  },
  {
    method: "POST",
    pattern: /v1\/SystemToSystem\/add-system-to-system$/,
    save: true,
    run: ({ store, body }) => addRow(store.systemToSystem, store, withSystemNames(store, body), samePair)
  },
  {
    method: "PUT",
    pattern: /v1\/SystemToSystem\/update-system-to-system$/,
    save: true,
    run: ({ store, body }) => updateRow(store.systemToSystem, body["id"], withSystemNames(store, body), samePair)
  },
  {
    method: "GET",
    pattern: /v1\/Menus\/get-all-menuScreens$/,
    run: ({ store }) => ok(clone(store.menus))
  },
  {
    method: "GET",
    pattern: /v1\/Menus\/get-menuScreens$/,
    run: ({ store }) => ok(clone(store.menus))
  },
  {
    method: "GET",
    pattern: /v1\/Menus\/get-menuScreen-byId$/,
    run: ({ store, query }) => {
      const row = store.menus.find((m) => m.id === Number(query.get("screenId")));
      return row ? ok(clone(row)) : fail("40401", "Not found");
    }
  },
  {
    method: "POST",
    pattern: /v1\/Menus\/add-menuScreen$/,
    save: true,
    run: ({ store, body }) => addRow(store.menus, store, withMenuSystemName(store, body), sameScreenInSystem)
  },
  {
    method: "PUT",
    pattern: /v1\/Menus\/update-menuScreen$/,
    save: true,
    run: ({ store, body }) => updateRow(store.menus, body["id"], withMenuSystemName(store, body), sameScreenInSystem)
  },
  {
    method: "GET",
    pattern: /v2\/Menus\/get-menuScreens-bySystemId$/,
    run: ({ store, query }) => ok(clone(store.menus.filter((m) => sameText(m["systemId"], query.get("systemId")))))
  },
  {
    method: "GET",
    pattern: /v1\/Menus\/get-menuRoleScreens-bySystemId$/,
    run: ({ store, query }) => {
      const role = store.roles.find((r) => r.id === Number(query.get("roleId")));
      const inSystem = role !== void 0 && sameText(role["systemId"], query.get("systemId"));
      return ok(inSystem ? clone(store.roleMenus.get(role.id) ?? []) : []);
    }
  },
  {
    method: "GET",
    pattern: /v1\/Roles\/get-all-roles$/,
    run: ({ store }) => ok(clone(store.roles))
  },
  {
    method: "GET",
    pattern: /v1\/Roles\/get-role$/,
    run: ({ store, query }) => ok(clone(store.roles.filter((r) => r.id === Number(query.get("roleId")))))
  },
  {
    method: "GET",
    pattern: /v1\/Roles\/get-roleMenu-byRoleId$/,
    run: ({ store, query }) => ok(clone(store.roleMenus.get(Number(query.get("roleId"))) ?? []))
  },
  {
    method: "POST",
    pattern: /v1\/Roles\/add-role$/,
    save: true,
    run: ({ store, body }) => {
      const { menus, ...role } = body;
      const systemName2 = store.systems.find((s) => s["systemId"] === role["systemId"])?.["systemName"] ?? null;
      const id = nextId(store, store.roles);
      const res = addRow(store.roles, store, { ...role, systemName: systemName2 }, sameRoleInSystem);
      if (isSuccess(res)) store.roleMenus.set(id, buildRoleMenus(store, id, menus));
      return res;
    }
  },
  {
    method: "PUT",
    pattern: /v1\/Roles\/update-role$/,
    save: true,
    run: ({ store, body }) => {
      const { menus, ...role } = body;
      const id = Number(role["id"] ?? role["roleId"]);
      const res = updateRow(store.roles, id, role, sameRoleInSystem);
      if (isSuccess(res)) store.roleMenus.set(id, buildRoleMenus(store, id, menus));
      return res;
    }
  },
  {
    method: "GET",
    pattern: /v1\/Users\/get-all-users$/,
    run: ({ store }) => ok(store.users.map(listUser))
  },
  {
    method: "GET",
    pattern: /v1\/Users\/get-user-byId$/,
    run: ({ store, query }) => {
      const user = store.users.find((u) => u.id === Number(query.get("userId")));
      if (!user) return fail("40401", "Not found");
      return ok({
        ...clone(fixtures["get-user-by-id.response"].data),
        ...clone(user),
        uamRoleName: uamRoleName(user["uamRoleId"])
      });
    }
  },
  {
    method: "GET",
    pattern: /v1\/Users\/get-userRole-byId$/,
    run: ({ store, query }) => {
      const user = store.users.find((u) => u.id === Number(query.get("userId")));
      if (!user) return fail("40401", "Not found");
      const rows = user["systemRoles"] ?? [];
      return ok({
        userId: user.id,
        userSystems: rows.map((r) => ({
          id: r["userSystemId"],
          systemId: r["systemId"],
          systemName: r["systemName"],
          roleId: r["roleId"],
          roleName: r["roleName"],
          menuRoleScreens: clone(store.roleMenus.get(Number(r["roleId"])) ?? [])
        }))
      });
    }
  },
  {
    method: "POST",
    pattern: /v1\/Users\/search-users-activeDirectory$/,
    run: ({ body }) => {
      const q = String(body["userName"] ?? "").toLowerCase();
      const hits = fixtures["ad-search.response"].data.filter(
        (u) => u.username.toLowerCase().includes(q)
      );
      return ok(clone(hits.length ? hits : fixtures["ad-search.response"].data));
    }
  },
  {
    method: "POST",
    pattern: /v1\/Users\/add-user$/,
    save: true,
    run: ({ store, body }) => addRow(store.users, store, userBody(store, body), byKey("username"))
  },
  {
    method: "PUT",
    pattern: /v1\/Users\/update-user\/(\d+)$/,
    save: true,
    run: ({ store, body, match }) => updateRow(store.users, match[1], userBody(store, body), byKey("username"))
  },
  { method: "GET", pattern: /v1\/UAM\/get-all-uam-roles$/, run: () => ok(clone(UAM_ROLES)) },
  {
    method: "GET",
    pattern: /v1\/Home\/get-userSystems$/,
    run: ({ store, query }) => ok(
      store.systems.filter((s) => s["status"] === "Active").map((s) => ({
        id: s.id,
        username: query.get("userName"),
        systemId: s["systemId"],
        systemName: s["systemName"],
        systemUrl: s["url"],
        systemType: s["type"],
        description: s["description"],
        ownerName: s["ownerName"],
        imageId: s["imageId"],
        data: null,
        image: s["icon"] ?? null,
        status: s["status"]
      }))
    )
  },
  {
    method: "GET",
    pattern: /v1\/Master\/get-generalData$/,
    run: ({ query }) => {
      const type = query.get("type");
      return ok(
        clone(
          fixtures["general-data-function.response"].data.filter(
            (g) => !type || g.type.toLowerCase() === type.toLowerCase()
          )
        )
      );
    }
  },
  {
    method: "GET",
    pattern: /v1\/Master\/get-icons$/,
    run: () => ok(
      Array.from({ length: 6 }, (_, i) => ({
        id: i + 1,
        category: "demo",
        name: `icon-${i + 1}`,
        data: btoa(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="${6 + i}" fill="currentColor"/></svg>`
        )
      }))
    )
  },
  { method: "POST", pattern: /v1\/UserAccesses\/add-useraccess-history$/, run: () => ok(true) },
  {
    method: "POST",
    pattern: /v1\/Reports\/get-departments$/,
    run: ({ store, body }) => {
      const name = systemName(store, body["systemId"]);
      const departments = [...new Set(store.users.map((u) => String(u["department"])))].sort();
      return ok(
        departments.map((department) => ({
          systemId: body["systemId"] ?? null,
          systemName: name,
          department
        }))
      );
    }
  },
  {
    method: "POST",
    pattern: /v1\/Reports\/generate-authorization-matrix-report$/,
    run: ({ store, body }) => {
      const dept = String(body["department"] ?? "");
      return reportFile(
        "authorization matrix",
        store.users.filter((u) => !dept || u["department"] === dept).map((u) => [String(u["username"]), String(u["department"]), "Example Role"])
      );
    }
  },
  {
    method: "POST",
    pattern: /v1\/Reports\/generate-audit-trails-report$/,
    run: ({ store }) => reportFile(
      "audit trails",
      store.users.map((u, i) => [`2025-01-0${i + 1}T10:00:00`, String(u["username"]), "Login"])
    )
  }
];
function createDemoApi() {
  const store = seed();
  let flag = "";
  return {
    setFlag(value) {
      flag = value === "40301" || value === "50001" || value === "session" ? value : "";
    },
    handle(method, url, body) {
      const [rawPath, rawQuery = ""] = url.split("#")[0].split("?");
      const path = rawPath.replace(/^https?:\/\/[^/]+/, "");
      const route = routes.find((r) => r.method === method.toUpperCase() && r.pattern.test(path));
      if (!route) return null;
      if (!route.open && flag === "50001") return fail("50001", "Simulated DB error (demo)");
      if (!route.open && flag === "session")
        return fail("40102", "Simulated session expiry (demo)");
      if (route.save && flag === "40301") return fail("40301", "Already existed");
      return route.run({
        store,
        body: body ?? {},
        query: new URLSearchParams(rawQuery),
        match: path.match(route.pattern)
      });
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEMO_MARKER,
  createDemoApi
});
