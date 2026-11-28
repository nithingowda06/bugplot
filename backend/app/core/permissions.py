ROLE_PERMISSIONS = {
    "viewer": frozenset({"read"}),
    "member": frozenset({"read", "testing:write"}),
    "admin": frozenset({"read", "testing:write", "settings:write", "members:email"}),
    "owner": frozenset({"read", "testing:write", "settings:write", "members:email", "lifecycle:write"}),
}
