ROLE_PERMISSIONS = {
    "viewer": frozenset({"read"}),
    "member": frozenset({"read", "testing:write", "project:write"}),
    "admin": frozenset({"read", "testing:write", "project:write", "settings:write", "project:archive", "verification:write", "members:email"}),
    "owner": frozenset({"read", "testing:write", "project:write", "settings:write", "project:archive", "verification:write", "members:email", "lifecycle:write"}),
}
