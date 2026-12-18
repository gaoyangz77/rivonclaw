/**
 * Admin team structure (ADR-112): the hierarchy tree, team lead and region
 * admin editors, and the refusals the Backend can return. Merged into
 * `ecommerce.affiliateTeam` for every supported locale. The region admin scope
 * editor reuses the ADR-110 copy in `affiliate-bd-shop-scope-translations.ts`.
 */
const en = {
  structureTab: "Team structure",
  structureTabSummary: "Team leads, region admins, and reporting lines",
  teamStructureTitle: "Team structure",
  teamStructureDescription:
    "Organize Creator Managers under team leads at any hierarchy depth. A team lead's scope includes all Creator Managers beneath them, and their actions are governed by the permissions you enable.",
  teamStructureSaved: "Team structure saved.",
  teamLeadArchived: "Team lead archived.",
  regionAdminArchived: "Region admin archived.",
  teamLeadAdd: "Add team lead",
  teamLeadAddTitle: "Add team lead",
  teamLeadEditTitle: "Edit team lead",
  teamLeadRole: "Team lead",
  teamStructureBdRole: "Creator Manager",
  regionAdminRole: "Region admin",
  teamStructureMember: "Team member",
  teamStructureMemberSearch: "Search team members",
  teamStructureMemberPlaceholder: "Select a team member",
  teamStructureMemberIneligible:
    "This team member no longer has the required role, so this profile is inactive until the role is restored.",
  teamStructureMemberIneligibleShort: "Role missing",
  teamStructureOpenMembers: "Open Members & permissions",
  teamLeadNoEligibleMembers:
    "No available team members have the Creator Team Lead role. Create one with that role in Members & permissions first.",
  teamLeadMemberHint:
    "Only team members with the Creator Team Lead role are listed. This can't be changed later.",
  regionAdminNoEligibleMembers:
    "No available team members have the Creator Region Admin role. Create one with that role in Members & permissions first.",
  regionAdminMemberHint:
    "Only team members with the Creator Region Admin role are listed. This can't be changed later.",
  teamStructureDisplayName: "Display name",
  teamStructureDisplayNameHint: "Shown in the team structure.",
  teamStructureReportsTo: "Reports to",
  teamStructureReportsToFor: "{{name}} reports to",
  teamStructureNoParent: "No team lead",
  teamStructureLeadCount: "Team leads: {{count}}",
  teamStructureBusinessDeveloperCount: "Creator Managers: {{count}}",
  teamStructureNoLeads: "No team leads yet. Add one to organize Creator Managers and other leads underneath.",
  teamStructureUnparentedTitle: "Unassigned to a team",
  teamStructureUnparentedEmpty: "All Creator Managers report to a team lead.",
  teamStructureCycle: "Reporting loop",
  teamStructureArchive: "Archive",
  teamStructureArchivedTitle: "Archived ({{count}})",
  teamLeadArchiveTitle: "Archive team lead",
  teamLeadArchiveMessage:
    'Archive {{name}}? Their team will no longer roll up to any leads above them. Creator Managers and leads below them will remain under "Unassigned to a team" until reassigned.',
  regionAdminArchiveTitle: "Archive region admin",
  regionAdminArchiveMessage: "Archive {{name}}? They will no longer be able to assign creators.",
  regionAdminsTitle: "Region admins",
  regionAdminsDescription:
    "A region admin's scope covers the regions and stores you grant, and their actions are governed by the permissions you enable.",
  regionAdminAdd: "Add region admin",
  regionAdminAddTitle: "Add region admin",
  regionAdminEditTitle: "Edit region admin",
  regionAdminsEmpty: "No region admins yet.",
  regionAdminScopeAllHint: "This region admin covers all stores, including stores connected later.",
  regionAdminScopeSpecificHint:
    "This region admin covers only the regions and stores selected below.",
  teamStructureErrorMemberInvalid:
    "This team member can't be used: they weren't found, are disabled, or their role doesn't include the matching affiliate permission.",
  teamStructureErrorProfileExists: "This team member already has an active profile.",
  teamStructureErrorProfileNotFound: "Profile not found. Refresh and try again.",
  teamStructureErrorProfileArchived: "This profile is archived.",
  teamStructureErrorBusinessDeveloperNotFound: "Creator Manager not found or is archived.",
  teamStructureErrorParentInvalid: "Selected team lead not found or is archived.",
  teamStructureErrorParentCycle:
    "A team lead can't report to themselves or to anyone on their own team.",
  teamStructureErrorShopNotFound:
    "One of the selected stores no longer exists. Reopen the editor and select again.",
  teamStructureErrorInputInvalid: "Check the name and selection, then try again.",
  permissionsLabel: "Permissions",
  permissionsHint:
    "Scope comes from the team structure or store access. Select what this person can do within their scope. Everyone can view the creator list.",
  permissionView: "View creator activity",
  permissionViewHint:
    "Workbench, conversations, AI actions, human handoffs, collaboration records, and creator contacts.",
  permissionOperate: "Manage creator activity",
  permissionOperateHint:
    "Review samples, send messages, approve AI actions, add tags, and edit contacts. Requires “View creator activity”.",
  permissionAllocate: "Assign creators",
  permissionAllocateHint:
    "Assign or reassign creators to a Creator Manager, or return them to the public pool.",
  permissionViewShort: "View",
  permissionOperateShort: "Manage",
  permissionAllocateShort: "Assign",
  permissionCampaign: "Create campaigns",
  permissionCampaignHint:
    "Create and manage campaigns for the regions and stores they cover, using any creator selection method.",
  permissionCampaignShort: "Campaigns",
  permissionAnalytics: "View analytics",
  permissionAnalyticsHint:
    "Opens Analytics with the overview, explore and details of the regions and stores they cover.",
  permissionAnalyticsShort: "Analytics",
  permissionNoneShort: "Creator list only",
};

type Copy = typeof en;

const zh: Copy = {
  structureTab: "团队架构",
  structureTabSummary: "组长、站点管理员、上下级关系",
  teamStructureTitle: "团队架构",
  teamStructureDescription:
    "把 BD 放到组长名下，层级不限。组长的范围是名下的 BD，能做什么取决于你勾选的权限。",
  teamStructureSaved: "团队结构已保存。",
  teamLeadArchived: "组长已归档。",
  regionAdminArchived: "站点管理员已归档。",
  teamLeadAdd: "添加组长",
  teamLeadAddTitle: "添加组长",
  teamLeadEditTitle: "编辑组长",
  teamLeadRole: "组长",
  teamStructureBdRole: "BD",
  regionAdminRole: "站点管理员",
  teamStructureMember: "成员",
  teamStructureMemberSearch: "搜索成员",
  teamStructureMemberPlaceholder: "选择成员",
  teamStructureMemberIneligible: "该成员已不再拥有对应角色，在角色恢复前此档案不会生效。",
  teamStructureMemberIneligibleShort: "角色缺失",
  teamStructureOpenMembers: "前往成员与权限",
  teamLeadNoEligibleMembers:
    "没有可选的成员拥有“达人组长”角色。请先到“成员与权限”创建一个该角色的成员。",
  teamLeadMemberHint: "只列出拥有“达人组长”角色的成员，选定后不能更换。",
  regionAdminNoEligibleMembers:
    "没有可选的成员拥有“达人站点管理员”角色。请先到“成员与权限”创建一个该角色的成员。",
  regionAdminMemberHint: "只列出拥有“达人站点管理员”角色的成员，选定后不能更换。",
  teamStructureDisplayName: "显示名称",
  teamStructureDisplayNameHint: "显示在团队架构中。",
  teamStructureReportsTo: "上级组长",
  teamStructureReportsToFor: "{{name}} 的上级组长",
  teamStructureNoParent: "无上级组长",
  teamStructureLeadCount: "下级组长：{{count}}",
  teamStructureBusinessDeveloperCount: "BD：{{count}}",
  teamStructureNoLeads: "还没有组长。先添加一位，再把 BD 和其他组长放到其名下。",
  teamStructureUnparentedTitle: "未归属任何组长",
  teamStructureUnparentedEmpty: "所有 BD 都已归属组长。",
  teamStructureCycle: "上下级成环",
  teamStructureArchive: "归档",
  teamStructureArchivedTitle: "已归档（{{count}}）",
  teamLeadArchiveTitle: "归档组长",
  teamLeadArchiveMessage:
    "归档 {{name}}?其团队不再计入上级组长的范围。名下的 BD 和组长会列在「未归属任何组长」下，直到你指定新的组长。",
  regionAdminArchiveTitle: "归档站点管理员",
  regionAdminArchiveMessage: "归档 {{name}}?此后其不能再分配达人。",
  regionAdminsTitle: "站点管理员",
  regionAdminsDescription: "站点管理员的范围是你授予的站点和店铺，能做什么取决于你勾选的权限。",
  regionAdminAdd: "添加站点管理员",
  regionAdminAddTitle: "添加站点管理员",
  regionAdminEditTitle: "编辑站点管理员",
  regionAdminsEmpty: "还没有站点管理员。",
  regionAdminScopeAllHint: "该站点管理员覆盖所有店铺，包括之后接入的店铺。",
  regionAdminScopeSpecificHint: "该站点管理员只覆盖下方选中的站点和店铺。",
  teamStructureErrorMemberInvalid:
    "无法使用该成员：成员不存在、已被停用，或其角色没有对应的联盟权限。",
  teamStructureErrorProfileExists: "该成员已有一个生效的档案。",
  teamStructureErrorProfileNotFound: "找不到该档案，请刷新后重试。",
  teamStructureErrorProfileArchived: "该档案已归档。",
  teamStructureErrorBusinessDeveloperNotFound: "找不到该 BD，或其已归档。",
  teamStructureErrorParentInvalid: "所选组长不存在或已归档。",
  teamStructureErrorParentCycle: "组长不能汇报给自己或自己团队里的人。",
  teamStructureErrorShopNotFound: "所选店铺中有已不存在的店铺，请重新打开编辑器再选择。",
  teamStructureErrorInputInvalid: "请检查名称和所选内容后重试。",
  permissionsLabel: "权限",
  permissionsHint:
    "范围来自团队结构或店铺范围，这里决定此人在范围内能做什么。所有人都能打开达人列表。",
  permissionView: "查看业务状态",
  permissionViewHint: "工作台、会话、AI 操作、转人工、合作记录和达人联系方式。",
  permissionOperate: "操作业务状态",
  permissionOperateHint:
    "审核申样、发消息、处理 AI 操作、打标签、编辑联系方式。需要同时勾选“查看业务状态”。",
  permissionAllocate: "分配达人",
  permissionAllocateHint: "为达人分配或更换 BD，或退回公池。",
  permissionViewShort: "查看",
  permissionOperateShort: "操作",
  permissionAllocateShort: "分配",
  permissionCampaign: "创建定邀计划",
  permissionCampaignHint:
    "可以创建和管理所负责站点/店铺的定邀计划，不限创建方式。",
  permissionCampaignShort: "定邀",
  permissionAnalytics: "查看数据分析",
  permissionAnalyticsHint:
    "可以打开「数据分析」，看所负责站点/店铺的总览、探索和明细。",
  permissionAnalyticsShort: "数据分析",
  permissionNoneShort: "仅达人列表",
};

const de: Copy = {
  structureTab: "Teamstruktur",
  structureTabSummary: "Teamleiter, Regionsadmins, Berichtslinien",
  teamStructureTitle: "Teamstruktur",
  teamStructureDescription:
    "Ordnen Sie BDs beliebig tief unter Teamleitern ein. Der Zuständigkeitsbereich eines Teamleiters sind die BDs unter ihm; was er darin tun darf, richtet sich nach den angekreuzten Berechtigungen.",
  teamStructureSaved: "Teamstruktur gespeichert.",
  teamLeadArchived: "Teamleiter archiviert.",
  regionAdminArchived: "Regionsadmin archiviert.",
  teamLeadAdd: "Teamleiter hinzufügen",
  teamLeadAddTitle: "Teamleiter hinzufügen",
  teamLeadEditTitle: "Teamleiter bearbeiten",
  teamLeadRole: "Teamleiter",
  teamStructureBdRole: "BD",
  regionAdminRole: "Regionsadmin",
  teamStructureMember: "Mitglied",
  teamStructureMemberSearch: "Mitglieder suchen",
  teamStructureMemberPlaceholder: "Mitglied auswählen",
  teamStructureMemberIneligible:
    "Dieses Mitglied hat die passende Rolle nicht mehr. Das Profil wird ignoriert, bis die Rolle wiederhergestellt ist.",
  teamStructureMemberIneligibleShort: "Rolle fehlt",
  teamStructureOpenMembers: "Mitglieder & Berechtigungen öffnen",
  teamLeadNoEligibleMembers:
    "Kein freies Mitglied hat die Rolle Creator-Teamleiter. Legen Sie zuerst unter Mitglieder & Berechtigungen ein Mitglied mit dieser Rolle an.",
  teamLeadMemberHint:
    "Es werden nur Mitglieder mit der Rolle Creator-Teamleiter angezeigt. Das Mitglied kann später nicht geändert werden.",
  regionAdminNoEligibleMembers:
    "Kein freies Mitglied hat die Rolle Creator-Regionsadmin. Legen Sie zuerst unter Mitglieder & Berechtigungen ein Mitglied mit dieser Rolle an.",
  regionAdminMemberHint:
    "Es werden nur Mitglieder mit der Rolle Creator-Regionsadmin angezeigt. Das Mitglied kann später nicht geändert werden.",
  teamStructureDisplayName: "Anzeigename",
  teamStructureDisplayNameHint: "Wird in der Teamstruktur angezeigt.",
  teamStructureReportsTo: "Berichtet an",
  teamStructureReportsToFor: "{{name}} berichtet an",
  teamStructureNoParent: "Kein Teamleiter",
  teamStructureLeadCount: "Teamleiter: {{count}}",
  teamStructureBusinessDeveloperCount: "BDs: {{count}}",
  teamStructureNoLeads:
    "Noch keine Teamleiter. Fügen Sie einen hinzu und ordnen Sie dann BDs und weitere Teamleiter darunter ein.",
  teamStructureUnparentedTitle: "In keinem Team",
  teamStructureUnparentedEmpty: "Jeder BD berichtet an einen Teamleiter.",
  teamStructureCycle: "Berichtsschleife",
  teamStructureArchive: "Archivieren",
  teamStructureArchivedTitle: "Archiviert ({{count}})",
  teamLeadArchiveTitle: "Teamleiter archivieren",
  teamLeadArchiveMessage:
    "{{name}} archivieren? Das Team zählt dann für übergeordnete Teamleiter nicht mehr mit. BDs und Teamleiter darunter erscheinen unter „In keinem Team“, bis Sie einen neuen Teamleiter zuweisen.",
  regionAdminArchiveTitle: "Regionsadmin archivieren",
  regionAdminArchiveMessage: "{{name}} archivieren? Er kann dann keine Creator mehr zuweisen.",
  regionAdminsTitle: "Regionsadmins",
  regionAdminsDescription:
    "Der Zuständigkeitsbereich eines Regionsadmins sind die Regionen und Shops, die Sie freigeben; was er darin tun darf, richtet sich nach den angekreuzten Berechtigungen.",
  regionAdminAdd: "Regionsadmin hinzufügen",
  regionAdminAddTitle: "Regionsadmin hinzufügen",
  regionAdminEditTitle: "Regionsadmin bearbeiten",
  regionAdminsEmpty: "Noch keine Regionsadmins.",
  regionAdminScopeAllHint: "Dieser Regionsadmin deckt alle Shops ab, auch später verbundene.",
  regionAdminScopeSpecificHint:
    "Dieser Regionsadmin deckt nur die unten ausgewählten Regionen und Shops ab.",
  teamStructureErrorMemberInvalid:
    "Dieses Mitglied kann nicht verwendet werden: Es wurde nicht gefunden, ist deaktiviert oder seine Rolle hat nicht den passenden Affiliate-Bereich.",
  teamStructureErrorProfileExists: "Dieses Mitglied hat bereits ein aktives Profil.",
  teamStructureErrorProfileNotFound:
    "Das Profil wurde nicht gefunden. Aktualisieren und erneut versuchen.",
  teamStructureErrorProfileArchived: "Dieses Profil ist archiviert.",
  teamStructureErrorBusinessDeveloperNotFound: "Der BD wurde nicht gefunden oder ist archiviert.",
  teamStructureErrorParentInvalid:
    "Der gewählte Teamleiter wurde nicht gefunden oder ist archiviert.",
  teamStructureErrorParentCycle:
    "Ein Teamleiter kann nicht an sich selbst oder an jemanden aus dem eigenen Team berichten.",
  teamStructureErrorShopNotFound:
    "Einer der gewählten Shops existiert nicht mehr. Öffnen Sie den Editor erneut und wählen Sie neu.",
  teamStructureErrorInputInvalid: "Prüfen Sie Name und Auswahl und versuchen Sie es erneut.",
  permissionsLabel: "Berechtigungen",
  permissionsHint:
    "Der Zuständigkeitsbereich ergibt sich aus der Teamstruktur oder dem Shop-Umfang. Hier legen Sie fest, was die Person darin tun darf. Die Creator-Liste kann jeder öffnen.",
  permissionView: "Geschäftsstatus ansehen",
  permissionViewHint:
    "Arbeitsbereich, Unterhaltungen, KI-Aktionen, Übergaben an Personen, Kooperationsdaten und Creator-Kontakte.",
  permissionOperate: "Geschäftsstatus bearbeiten",
  permissionOperateHint:
    "Muster prüfen, Nachrichten senden, über KI-Aktionen entscheiden, taggen und Kontakte bearbeiten. Erfordert „Geschäftsstatus ansehen“.",
  permissionAllocate: "Creator zuweisen",
  permissionAllocateHint:
    "Creator einem BD zuweisen oder neu zuweisen, oder in den öffentlichen Pool zurückgeben.",
  permissionViewShort: "Ansehen",
  permissionOperateShort: "Bearbeiten",
  permissionAllocateShort: "Zuweisen",
  permissionCampaign: "Kampagnen erstellen",
  permissionCampaignHint:
    "Darf Kampagnen für die zugeordneten Sites und Shops erstellen und verwalten, unabhängig davon, wie die Creator ausgewählt werden.",
  permissionCampaignShort: "Kampagnen",
  permissionAnalytics: "Analysen ansehen",
  permissionAnalyticsHint:
    "Öffnet Analysen mit Übersicht, Erkunden und Details der zugeordneten Sites und Shops.",
  permissionAnalyticsShort: "Analysen",
  permissionNoneShort: "Nur Creator-Liste",
};

const es: Copy = {
  structureTab: "Estructura del equipo",
  structureTabSummary: "Líderes de equipo, administradores de región, líneas de dependencia",
  teamStructureTitle: "Estructura del equipo",
  teamStructureDescription:
    "Coloque BDs bajo líderes de equipo, a cualquier profundidad. El alcance de un líder de equipo son los BDs de su equipo; lo que puede hacer dentro de él depende de los permisos que marque.",
  teamStructureSaved: "Estructura del equipo guardada.",
  teamLeadArchived: "Líder de equipo archivado.",
  regionAdminArchived: "Administrador regional archivado.",
  teamLeadAdd: "Añadir líder de equipo",
  teamLeadAddTitle: "Añadir líder de equipo",
  teamLeadEditTitle: "Editar líder de equipo",
  teamLeadRole: "Líder de equipo",
  teamStructureBdRole: "BD",
  regionAdminRole: "Administrador de región",
  teamStructureMember: "Miembro",
  teamStructureMemberSearch: "Buscar miembros",
  teamStructureMemberPlaceholder: "Elija un miembro",
  teamStructureMemberIneligible:
    "Este miembro ya no tiene el rol correspondiente, así que este perfil se ignora hasta que se restablezca el rol.",
  teamStructureMemberIneligibleShort: "Falta el rol",
  teamStructureOpenMembers: "Abrir Miembros y permisos",
  teamLeadNoEligibleMembers:
    "Ningún miembro libre tiene el rol Líder de equipo de creadores. Crea primero un miembro con ese rol en Miembros y permisos.",
  teamLeadMemberHint:
    "Solo se muestran los miembros con el rol Líder de equipo de creadores. El miembro no se puede cambiar después.",
  regionAdminNoEligibleMembers:
    "Ningún miembro libre tiene el rol Administrador de región de creadores. Crea primero un miembro con ese rol en Miembros y permisos.",
  regionAdminMemberHint:
    "Solo se muestran los miembros con el rol Administrador de región de creadores. El miembro no se puede cambiar después.",
  teamStructureDisplayName: "Nombre visible",
  teamStructureDisplayNameHint: "Se muestra en la estructura del equipo.",
  teamStructureReportsTo: "Depende de",
  teamStructureReportsToFor: "{{name}} depende de",
  teamStructureNoParent: "Sin líder de equipo",
  teamStructureLeadCount: "Líderes de equipo: {{count}}",
  teamStructureBusinessDeveloperCount: "BDs: {{count}}",
  teamStructureNoLeads:
    "Aún no hay líderes de equipo. Añada uno y coloque debajo BDs y otros líderes.",
  teamStructureUnparentedTitle: "Sin equipo",
  teamStructureUnparentedEmpty: "Todos los BDs dependen de un líder de equipo.",
  teamStructureCycle: "Bucle de dependencia",
  teamStructureArchive: "Archivar",
  teamStructureArchivedTitle: "Archivados ({{count}})",
  teamLeadArchiveTitle: "Archivar líder de equipo",
  teamLeadArchiveMessage:
    "¿Archivar a {{name}}? Su equipo deja de contar para los líderes superiores. Los BDs y líderes de su equipo quedan en «Sin equipo» hasta que asigne un nuevo líder.",
  regionAdminArchiveTitle: "Archivar administrador de región",
  regionAdminArchiveMessage: "¿Archivar a {{name}}? Ya no podrá asignar creadores.",
  regionAdminsTitle: "Administradores de región",
  regionAdminsDescription:
    "El alcance de un administrador de región son las regiones y tiendas que concede; lo que puede hacer dentro de él depende de los permisos que marque.",
  regionAdminAdd: "Añadir administrador de región",
  regionAdminAddTitle: "Añadir administrador de región",
  regionAdminEditTitle: "Editar administrador de región",
  regionAdminsEmpty: "Aún no hay administradores de región.",
  regionAdminScopeAllHint:
    "Este administrador de región abarca todas las tiendas, incluidas las que se conecten más adelante.",
  regionAdminScopeSpecificHint:
    "Este administrador de región solo abarca las regiones y tiendas seleccionadas abajo.",
  teamStructureErrorMemberInvalid:
    "No se puede usar este miembro: no se encontró, está desactivado o su rol no tiene el permiso de afiliados correspondiente.",
  teamStructureErrorProfileExists: "Este miembro ya tiene un perfil activo.",
  teamStructureErrorProfileNotFound: "No se encontró el perfil. Actualice e inténtelo de nuevo.",
  teamStructureErrorProfileArchived: "Este perfil está archivado.",
  teamStructureErrorBusinessDeveloperNotFound: "No se encontró el BD o está archivado.",
  teamStructureErrorParentInvalid: "El líder de equipo elegido no se encontró o está archivado.",
  teamStructureErrorParentCycle:
    "Un líder de equipo no puede depender de sí mismo ni de alguien de su propio equipo.",
  teamStructureErrorShopNotFound:
    "Una de las tiendas seleccionadas ya no existe. Vuelva a abrir el editor y elija de nuevo.",
  teamStructureErrorInputInvalid: "Revise el nombre y la selección e inténtelo de nuevo.",
  permissionsLabel: "Permisos",
  permissionsHint:
    "El alcance viene de la estructura del equipo o de las tiendas concedidas. Aquí eliges qué puede hacer la persona dentro de él. Todos pueden abrir la lista de creadores.",
  permissionView: "Ver el estado del negocio",
  permissionViewHint:
    "Espacio de trabajo, conversaciones, acciones de la IA, traspasos a una persona, registros de colaboración y contactos de creadores.",
  permissionOperate: "Operar el estado del negocio",
  permissionOperateHint:
    "Revisar muestras, enviar mensajes, decidir sobre acciones de la IA, etiquetar y editar contactos. Requiere «Ver el estado del negocio».",
  permissionAllocate: "Asignar creadores",
  permissionAllocateHint: "Asignar o reasignar creadores a un BD, o devolverlos al grupo público.",
  permissionViewShort: "Ver",
  permissionOperateShort: "Operar",
  permissionAllocateShort: "Asignar",
  permissionCampaign: "Crear campañas",
  permissionCampaignHint:
    "Puede crear y gestionar campañas de los sitios y tiendas que cubre, sea cual sea la forma de elegir a los creadores.",
  permissionCampaignShort: "Campañas",
  permissionAnalytics: "Ver análisis",
  permissionAnalyticsHint:
    "Abre Análisis con el resumen, la exploración y el detalle de los sitios y tiendas que cubre.",
  permissionAnalyticsShort: "Análisis",
  permissionNoneShort: "Solo lista de creadores",
};

const fr: Copy = {
  structureTab: "Structure de l'équipe",
  structureTabSummary: "Chefs d'équipe, administrateurs de région, liens hiérarchiques",
  teamStructureTitle: "Structure de l'équipe",
  teamStructureDescription:
    "Placez les BD sous des chefs d'équipe, à n'importe quelle profondeur. Le périmètre d'un chef d'équipe est constitué des BD de son équipe ; ce qu'il peut y faire dépend des autorisations que vous cochez.",
  teamStructureSaved: "Structure de l'équipe enregistrée.",
  teamLeadArchived: "Chef d'équipe archivé.",
  regionAdminArchived: "Administrateur régional archivé.",
  teamLeadAdd: "Ajouter un chef d'équipe",
  teamLeadAddTitle: "Ajouter un chef d'équipe",
  teamLeadEditTitle: "Modifier le chef d'équipe",
  teamLeadRole: "Chef d'équipe",
  teamStructureBdRole: "BD",
  regionAdminRole: "Administrateur de région",
  teamStructureMember: "Membre",
  teamStructureMemberSearch: "Rechercher des membres",
  teamStructureMemberPlaceholder: "Choisir un membre",
  teamStructureMemberIneligible:
    "Ce membre n'a plus le rôle correspondant ; ce profil est ignoré tant que le rôle n'est pas rétabli.",
  teamStructureMemberIneligibleShort: "Rôle manquant",
  teamStructureOpenMembers: "Ouvrir Membres et autorisations",
  teamLeadNoEligibleMembers:
    "Aucun membre disponible n’a le rôle Chef d’équipe créateurs. Créez d’abord un membre avec ce rôle dans Membres et autorisations.",
  teamLeadMemberHint:
    "Seuls les membres ayant le rôle Chef d’équipe créateurs sont listés. Le membre ne pourra plus être changé ensuite.",
  regionAdminNoEligibleMembers:
    "Aucun membre disponible n’a le rôle Administrateur de région créateurs. Créez d’abord un membre avec ce rôle dans Membres et autorisations.",
  regionAdminMemberHint:
    "Seuls les membres ayant le rôle Administrateur de région créateurs sont listés. Le membre ne pourra plus être changé ensuite.",
  teamStructureDisplayName: "Nom affiché",
  teamStructureDisplayNameHint: "Affiché dans la structure de l'équipe.",
  teamStructureReportsTo: "Rattaché à",
  teamStructureReportsToFor: "{{name}} est rattaché à",
  teamStructureNoParent: "Aucun chef d'équipe",
  teamStructureLeadCount: "Chefs d'équipe : {{count}}",
  teamStructureBusinessDeveloperCount: "BD : {{count}}",
  teamStructureNoLeads:
    "Aucun chef d'équipe pour l'instant. Ajoutez-en un, puis placez dessous des BD et d'autres chefs.",
  teamStructureUnparentedTitle: "Dans aucune équipe",
  teamStructureUnparentedEmpty: "Chaque BD est rattaché à un chef d'équipe.",
  teamStructureCycle: "Boucle hiérarchique",
  teamStructureArchive: "Archiver",
  teamStructureArchivedTitle: "Archivés ({{count}})",
  teamLeadArchiveTitle: "Archiver le chef d'équipe",
  teamLeadArchiveMessage:
    "Archiver {{name}} ? Son équipe ne compte plus pour les chefs au-dessus. Les BD et chefs en dessous restent sous « Dans aucune équipe » jusqu'à l'attribution d'un nouveau chef.",
  regionAdminArchiveTitle: "Archiver l'administrateur de région",
  regionAdminArchiveMessage: "Archiver {{name}} ? Il ne pourra plus attribuer de créateurs.",
  regionAdminsTitle: "Administrateurs de région",
  regionAdminsDescription:
    "Le périmètre d'un administrateur de région est constitué des régions et boutiques que vous accordez ; ce qu'il peut y faire dépend des autorisations que vous cochez.",
  regionAdminAdd: "Ajouter un administrateur de région",
  regionAdminAddTitle: "Ajouter un administrateur de région",
  regionAdminEditTitle: "Modifier l'administrateur de région",
  regionAdminsEmpty: "Aucun administrateur de région pour l'instant.",
  regionAdminScopeAllHint:
    "Cet administrateur de région couvre toutes les boutiques, y compris celles connectées plus tard.",
  regionAdminScopeSpecificHint:
    "Cet administrateur de région ne couvre que les régions et boutiques sélectionnées ci-dessous.",
  teamStructureErrorMemberInvalid:
    "Ce membre ne peut pas être utilisé : introuvable, désactivé, ou son rôle n'a pas la permission d'affiliation correspondante.",
  teamStructureErrorProfileExists: "Ce membre a déjà un profil actif.",
  teamStructureErrorProfileNotFound: "Profil introuvable. Actualisez et réessayez.",
  teamStructureErrorProfileArchived: "Ce profil est archivé.",
  teamStructureErrorBusinessDeveloperNotFound: "BD introuvable ou archivé.",
  teamStructureErrorParentInvalid: "Le chef d'équipe choisi est introuvable ou archivé.",
  teamStructureErrorParentCycle:
    "Un chef d'équipe ne peut pas être rattaché à lui-même ni à quelqu'un de sa propre équipe.",
  teamStructureErrorShopNotFound:
    "Une des boutiques sélectionnées n'existe plus. Rouvrez l'éditeur et choisissez à nouveau.",
  teamStructureErrorInputInvalid: "Vérifiez le nom et la sélection, puis réessayez.",
  permissionsLabel: "Autorisations",
  permissionsHint:
    "Le périmètre vient de la structure d'équipe ou des boutiques accordées. Vous choisissez ici ce que la personne peut y faire. Tout le monde peut ouvrir la liste des créateurs.",
  permissionView: "Consulter l’état de l’activité",
  permissionViewHint:
    "Espace de travail, conversations, actions de l’IA, transferts à une personne, historique des collaborations et contacts des créateurs.",
  permissionOperate: "Gérer l’état de l’activité",
  permissionOperateHint:
    "Examiner les échantillons, envoyer des messages, décider des actions de l’IA, étiqueter et modifier les contacts. Nécessite « Consulter l’état de l’activité ».",
  permissionAllocate: "Attribuer des créateurs",
  permissionAllocateHint:
    "Attribuer ou réattribuer des créateurs à un BD, ou les remettre au pool public.",
  permissionViewShort: "Consulter",
  permissionOperateShort: "Gérer",
  permissionAllocateShort: "Attribuer",
  permissionCampaign: "Créer des campagnes",
  permissionCampaignHint:
    "Peut créer et gérer les campagnes des sites et boutiques qu’il couvre, quelle que soit la façon de choisir les créateurs.",
  permissionCampaignShort: "Campagnes",
  permissionAnalytics: "Voir les analyses",
  permissionAnalyticsHint:
    "Ouvre Analyses avec l’aperçu, l’exploration et le détail des sites et boutiques qu’il couvre.",
  permissionAnalyticsShort: "Analyses",
  permissionNoneShort: "Liste des créateurs seulement",
};

const id: Copy = {
  structureTab: "Struktur tim",
  structureTabSummary: "Ketua tim, admin wilayah, garis pelaporan",
  teamStructureTitle: "Struktur tim",
  teamStructureDescription:
    "Tempatkan BD di bawah ketua tim, dengan kedalaman berapa pun. Cakupan ketua tim adalah BD di bawahnya; apa yang boleh dilakukannya mengikuti izin yang Anda centang.",
  teamStructureSaved: "Struktur tim disimpan.",
  teamLeadArchived: "Ketua tim diarsipkan.",
  regionAdminArchived: "Admin wilayah diarsipkan.",
  teamLeadAdd: "Tambah ketua tim",
  teamLeadAddTitle: "Tambah ketua tim",
  teamLeadEditTitle: "Ubah ketua tim",
  teamLeadRole: "Ketua tim",
  teamStructureBdRole: "BD",
  regionAdminRole: "Admin wilayah",
  teamStructureMember: "Anggota",
  teamStructureMemberSearch: "Cari anggota",
  teamStructureMemberPlaceholder: "Pilih anggota",
  teamStructureMemberIneligible:
    "Anggota ini tidak lagi memiliki peran yang sesuai, jadi profil ini diabaikan sampai peran dipulihkan.",
  teamStructureMemberIneligibleShort: "Peran hilang",
  teamStructureOpenMembers: "Buka Anggota & izin",
  teamLeadNoEligibleMembers:
    "Tidak ada anggota bebas dengan peran Ketua tim kreator. Buat dulu anggota dengan peran itu di Anggota & izin.",
  teamLeadMemberHint:
    "Hanya anggota dengan peran Ketua tim kreator yang ditampilkan. Anggota tidak dapat diganti setelahnya.",
  regionAdminNoEligibleMembers:
    "Tidak ada anggota bebas dengan peran Admin wilayah kreator. Buat dulu anggota dengan peran itu di Anggota & izin.",
  regionAdminMemberHint:
    "Hanya anggota dengan peran Admin wilayah kreator yang ditampilkan. Anggota tidak dapat diganti setelahnya.",
  teamStructureDisplayName: "Nama tampilan",
  teamStructureDisplayNameHint: "Ditampilkan di struktur tim.",
  teamStructureReportsTo: "Melapor ke",
  teamStructureReportsToFor: "{{name}} melapor ke",
  teamStructureNoParent: "Tanpa ketua tim",
  teamStructureLeadCount: "Ketua tim: {{count}}",
  teamStructureBusinessDeveloperCount: "BD: {{count}}",
  teamStructureNoLeads:
    "Belum ada ketua tim. Tambahkan satu, lalu tempatkan BD dan ketua lain di bawahnya.",
  teamStructureUnparentedTitle: "Tidak di tim mana pun",
  teamStructureUnparentedEmpty: "Setiap BD melapor ke seorang ketua tim.",
  teamStructureCycle: "Putaran pelaporan",
  teamStructureArchive: "Arsipkan",
  teamStructureArchivedTitle: "Diarsipkan ({{count}})",
  teamLeadArchiveTitle: "Arsipkan ketua tim",
  teamLeadArchiveMessage:
    'Arsipkan {{name}}? Timnya tidak lagi dihitung untuk ketua di atasnya. BD dan ketua di bawahnya tetap tercantum di "Tidak di tim mana pun" sampai Anda menetapkan ketua tim baru.',
  regionAdminArchiveTitle: "Arsipkan admin wilayah",
  regionAdminArchiveMessage: "Arsipkan {{name}}? Ia tidak lagi dapat membagikan kreator.",
  regionAdminsTitle: "Admin wilayah",
  regionAdminsDescription:
    "Cakupan admin wilayah adalah wilayah dan toko yang Anda berikan; apa yang boleh dilakukannya mengikuti izin yang Anda centang.",
  regionAdminAdd: "Tambah admin wilayah",
  regionAdminAddTitle: "Tambah admin wilayah",
  regionAdminEditTitle: "Ubah admin wilayah",
  regionAdminsEmpty: "Belum ada admin wilayah.",
  regionAdminScopeAllHint:
    "Admin wilayah ini mencakup semua toko, termasuk toko yang dihubungkan kemudian.",
  regionAdminScopeSpecificHint:
    "Admin wilayah ini hanya mencakup wilayah dan toko yang dipilih di bawah.",
  teamStructureErrorMemberInvalid:
    "Anggota ini tidak dapat dipakai: tidak ditemukan, dinonaktifkan, atau perannya tidak memiliki izin afiliasi yang sesuai.",
  teamStructureErrorProfileExists: "Anggota ini sudah memiliki profil aktif.",
  teamStructureErrorProfileNotFound: "Profil tidak ditemukan. Muat ulang lalu coba lagi.",
  teamStructureErrorProfileArchived: "Profil ini diarsipkan.",
  teamStructureErrorBusinessDeveloperNotFound: "BD tidak ditemukan atau diarsipkan.",
  teamStructureErrorParentInvalid: "Ketua tim yang dipilih tidak ditemukan atau diarsipkan.",
  teamStructureErrorParentCycle:
    "Ketua tim tidak dapat melapor ke dirinya sendiri atau ke anggota timnya sendiri.",
  teamStructureErrorShopNotFound:
    "Salah satu toko yang dipilih sudah tidak ada. Buka editor lagi dan pilih ulang.",
  teamStructureErrorInputInvalid: "Periksa nama dan pilihan, lalu coba lagi.",
  permissionsLabel: "Izin",
  permissionsHint:
    "Cakupan berasal dari struktur tim atau toko yang diberikan. Di sini Anda memilih apa yang boleh dilakukan orang ini di dalamnya. Semua orang dapat membuka daftar Creator.",
  permissionView: "Lihat status bisnis",
  permissionViewHint: "Ruang kerja, percakapan, tindakan AI, penyerahan ke orang, catatan kolaborasi, dan kontak kreator.",
  permissionOperate: "Operasikan status bisnis",
  permissionOperateHint:
    "Meninjau sampel, mengirim pesan, memutuskan tindakan AI, memberi tag, dan mengedit kontak. Memerlukan “Lihat status bisnis”.",
  permissionAllocate: "Alokasikan Creator",
  permissionAllocateHint:
    "Menugaskan atau menugaskan ulang Creator ke BD, atau mengembalikannya ke kolam publik.",
  permissionViewShort: "Lihat",
  permissionOperateShort: "Operasi",
  permissionAllocateShort: "Alokasi",
  permissionCampaign: "Buat kampanye",
  permissionCampaignHint:
    "Dapat membuat dan mengelola kampanye untuk situs dan toko yang dicakup, apa pun cara memilih kreatornya.",
  permissionCampaignShort: "Kampanye",
  permissionAnalytics: "Lihat analitik",
  permissionAnalyticsHint:
    "Membuka Analitik dengan ringkasan, eksplorasi, dan rincian situs dan toko yang dicakup.",
  permissionAnalyticsShort: "Analitik",
  permissionNoneShort: "Hanya daftar Creator",
};

const it: Copy = {
  structureTab: "Struttura del team",
  structureTabSummary: "Responsabili di team, amministratori di area, linee di riporto",
  teamStructureTitle: "Struttura del team",
  teamStructureDescription:
    "Inserisci i BD sotto i responsabili di team, a qualsiasi profondità. L'ambito di un responsabile sono i BD del suo team; ciò che può fare al suo interno dipende dai permessi che spunti.",
  teamStructureSaved: "Struttura del team salvata.",
  teamLeadArchived: "Responsabile di team archiviato.",
  regionAdminArchived: "Amministratore regionale archiviato.",
  teamLeadAdd: "Aggiungi responsabile di team",
  teamLeadAddTitle: "Aggiungi responsabile di team",
  teamLeadEditTitle: "Modifica responsabile di team",
  teamLeadRole: "Responsabile di team",
  teamStructureBdRole: "BD",
  regionAdminRole: "Amministratore di area",
  teamStructureMember: "Membro",
  teamStructureMemberSearch: "Cerca membri",
  teamStructureMemberPlaceholder: "Scegli un membro",
  teamStructureMemberIneligible:
    "Questo membro non ha più il ruolo corrispondente, quindi il profilo viene ignorato finché il ruolo non viene ripristinato.",
  teamStructureMemberIneligibleShort: "Ruolo mancante",
  teamStructureOpenMembers: "Apri Membri e autorizzazioni",
  teamLeadNoEligibleMembers:
    "Nessun membro libero ha il ruolo Capo team creator. Crea prima un membro con quel ruolo in Membri e autorizzazioni.",
  teamLeadMemberHint:
    "Sono elencati solo i membri con il ruolo Capo team creator. Il membro non potrà essere cambiato in seguito.",
  regionAdminNoEligibleMembers:
    "Nessun membro libero ha il ruolo Amministratore di area creator. Crea prima un membro con quel ruolo in Membri e autorizzazioni.",
  regionAdminMemberHint:
    "Sono elencati solo i membri con il ruolo Amministratore di area creator. Il membro non potrà essere cambiato in seguito.",
  teamStructureDisplayName: "Nome visualizzato",
  teamStructureDisplayNameHint: "Mostrato nella struttura del team.",
  teamStructureReportsTo: "Risponde a",
  teamStructureReportsToFor: "{{name}} risponde a",
  teamStructureNoParent: "Nessun responsabile",
  teamStructureLeadCount: "Responsabili di team: {{count}}",
  teamStructureBusinessDeveloperCount: "BD: {{count}}",
  teamStructureNoLeads:
    "Ancora nessun responsabile di team. Aggiungine uno, poi inserisci sotto di lui BD e altri responsabili.",
  teamStructureUnparentedTitle: "In nessun team",
  teamStructureUnparentedEmpty: "Ogni BD risponde a un responsabile di team.",
  teamStructureCycle: "Ciclo di riporto",
  teamStructureArchive: "Archivia",
  teamStructureArchivedTitle: "Archiviati ({{count}})",
  teamLeadArchiveTitle: "Archivia responsabile di team",
  teamLeadArchiveMessage:
    "Archiviare {{name}}? Il suo team non conta più per i responsabili sopra di lui. BD e responsabili sotto di lui restano in «In nessun team» finché non assegni un nuovo responsabile.",
  regionAdminArchiveTitle: "Archivia amministratore di area",
  regionAdminArchiveMessage: "Archiviare {{name}}? Non potrà più assegnare creator.",
  regionAdminsTitle: "Amministratori di area",
  regionAdminsDescription:
    "L'ambito di un amministratore di area sono le aree e i negozi che concedi; ciò che può fare al suo interno dipende dai permessi che spunti.",
  regionAdminAdd: "Aggiungi amministratore di area",
  regionAdminAddTitle: "Aggiungi amministratore di area",
  regionAdminEditTitle: "Modifica amministratore di area",
  regionAdminsEmpty: "Ancora nessun amministratore di area.",
  regionAdminScopeAllHint:
    "Questo amministratore di area copre tutti i negozi, compresi quelli collegati in seguito.",
  regionAdminScopeSpecificHint:
    "Questo amministratore di area copre solo le aree e i negozi selezionati qui sotto.",
  teamStructureErrorMemberInvalid:
    "Questo membro non può essere usato: non trovato, disattivato o con un ruolo privo del permesso di affiliazione corrispondente.",
  teamStructureErrorProfileExists: "Questo membro ha già un profilo attivo.",
  teamStructureErrorProfileNotFound: "Profilo non trovato. Aggiorna e riprova.",
  teamStructureErrorProfileArchived: "Questo profilo è archiviato.",
  teamStructureErrorBusinessDeveloperNotFound: "BD non trovato o archiviato.",
  teamStructureErrorParentInvalid:
    "Il responsabile di team scelto non è stato trovato o è archiviato.",
  teamStructureErrorParentCycle:
    "Un responsabile di team non può rispondere a sé stesso né a qualcuno del proprio team.",
  teamStructureErrorShopNotFound:
    "Uno dei negozi selezionati non esiste più. Riapri l'editor e scegli di nuovo.",
  teamStructureErrorInputInvalid: "Controlla il nome e la selezione, poi riprova.",
  permissionsLabel: "Permessi",
  permissionsHint:
    "L'ambito deriva dalla struttura del team o dai negozi concessi. Qui scegli cosa può fare la persona al suo interno. Tutti possono aprire l'elenco dei creator.",
  permissionView: "Visualizzare lo stato dell’attività",
  permissionViewHint:
    "Area di lavoro, conversazioni, azioni dell’IA, passaggi a una persona, registri di collaborazione e contatti dei creator.",
  permissionOperate: "Gestire lo stato dell’attività",
  permissionOperateHint:
    "Rivedere i campioni, inviare messaggi, decidere sulle azioni dell’IA, taggare e modificare i contatti. Richiede «Visualizzare lo stato dell’attività».",
  permissionAllocate: "Assegnare i creator",
  permissionAllocateHint:
    "Assegnare o riassegnare i creator a un BD, o restituirli al pool pubblico.",
  permissionViewShort: "Visualizza",
  permissionOperateShort: "Gestisci",
  permissionAllocateShort: "Assegna",
  permissionCampaign: "Creare campagne",
  permissionCampaignHint:
    "Può creare e gestire le campagne dei siti e dei negozi che copre, in qualsiasi modo vengano scelti i creator.",
  permissionCampaignShort: "Campagne",
  permissionAnalytics: "Vedi le analisi",
  permissionAnalyticsHint:
    "Apre Analisi con panoramica, esplorazione e dettagli dei siti e dei negozi che copre.",
  permissionAnalyticsShort: "Analisi",
  permissionNoneShort: "Solo elenco creator",
};

const th: Copy = {
  structureTab: "โครงสร้างทีม",
  structureTabSummary: "หัวหน้าทีม ผู้ดูแลภูมิภาค สายการรายงาน",
  teamStructureTitle: "โครงสร้างทีม",
  teamStructureDescription:
    "จัด BD ไว้ภายใต้หัวหน้าทีมได้หลายระดับ ขอบเขตของหัวหน้าทีมคือ BD ที่อยู่ใต้ทีม ส่วนสิ่งที่ทำได้ในขอบเขตนั้นขึ้นอยู่กับสิทธิ์ที่คุณติ๊กเลือก",
  teamStructureSaved: "บันทึกโครงสร้างทีมแล้ว",
  teamLeadArchived: "เก็บถาวรหัวหน้าทีมแล้ว",
  regionAdminArchived: "เก็บถาวรผู้ดูแลภูมิภาคแล้ว",
  teamLeadAdd: "เพิ่มหัวหน้าทีม",
  teamLeadAddTitle: "เพิ่มหัวหน้าทีม",
  teamLeadEditTitle: "แก้ไขหัวหน้าทีม",
  teamLeadRole: "หัวหน้าทีม",
  teamStructureBdRole: "BD",
  regionAdminRole: "ผู้ดูแลภูมิภาค",
  teamStructureMember: "สมาชิก",
  teamStructureMemberSearch: "ค้นหาสมาชิก",
  teamStructureMemberPlaceholder: "เลือกสมาชิก",
  teamStructureMemberIneligible: "สมาชิกคนนี้ไม่มีบทบาทที่ตรงกันแล้ว โปรไฟล์นี้จึงไม่มีผลจนกว่าจะคืนบทบาท",
  teamStructureMemberIneligibleShort: "ไม่มีบทบาท",
  teamStructureOpenMembers: "ไปที่สมาชิกและสิทธิ์",
  teamLeadNoEligibleMembers:
    "ไม่มีสมาชิกที่ว่างซึ่งมีบทบาทหัวหน้าทีมครีเอเตอร์ โปรดสร้างสมาชิกที่มีบทบาทนี้ในสมาชิกและสิทธิ์ก่อน",
  teamLeadMemberHint: "แสดงเฉพาะสมาชิกที่มีบทบาทหัวหน้าทีมครีเอเตอร์ และเปลี่ยนสมาชิกภายหลังไม่ได้",
  regionAdminNoEligibleMembers:
    "ไม่มีสมาชิกที่ว่างซึ่งมีบทบาทผู้ดูแลภูมิภาคครีเอเตอร์ โปรดสร้างสมาชิกที่มีบทบาทนี้ในสมาชิกและสิทธิ์ก่อน",
  regionAdminMemberHint: "แสดงเฉพาะสมาชิกที่มีบทบาทผู้ดูแลภูมิภาคครีเอเตอร์ และเปลี่ยนสมาชิกภายหลังไม่ได้",
  teamStructureDisplayName: "ชื่อที่แสดง",
  teamStructureDisplayNameHint: "แสดงในโครงสร้างทีม",
  teamStructureReportsTo: "รายงานต่อ",
  teamStructureReportsToFor: "{{name}} รายงานต่อ",
  teamStructureNoParent: "ไม่มีหัวหน้าทีม",
  teamStructureLeadCount: "หัวหน้าทีม: {{count}}",
  teamStructureBusinessDeveloperCount: "BD: {{count}}",
  teamStructureNoLeads: "ยังไม่มีหัวหน้าทีม เพิ่มหนึ่งคน แล้วจัด BD และหัวหน้าทีมคนอื่นไว้ใต้เขา",
  teamStructureUnparentedTitle: "ไม่อยู่ในทีมใด",
  teamStructureUnparentedEmpty: "BD ทุกคนรายงานต่อหัวหน้าทีมแล้ว",
  teamStructureCycle: "สายรายงานวนกลับ",
  teamStructureArchive: "เก็บถาวร",
  teamStructureArchivedTitle: "เก็บถาวรแล้ว ({{count}})",
  teamLeadArchiveTitle: "เก็บถาวรหัวหน้าทีม",
  teamLeadArchiveMessage:
    'เก็บถาวร {{name}} หรือไม่ ทีมของเขาจะไม่นับรวมให้หัวหน้าที่อยู่เหนือขึ้นไป BD และหัวหน้าทีมที่อยู่ใต้เขาจะแสดงใน "ไม่อยู่ในทีมใด" จนกว่าคุณจะกำหนดหัวหน้าทีมใหม่',
  regionAdminArchiveTitle: "เก็บถาวรผู้ดูแลภูมิภาค",
  regionAdminArchiveMessage: "เก็บถาวร {{name}} หรือไม่ เขาจะไม่สามารถมอบหมายครีเอเตอร์ได้อีก",
  regionAdminsTitle: "ผู้ดูแลภูมิภาค",
  regionAdminsDescription:
    "ขอบเขตของผู้ดูแลภูมิภาคคือภูมิภาคและร้านค้าที่คุณมอบให้ ส่วนสิ่งที่ทำได้ในขอบเขตนั้นขึ้นอยู่กับสิทธิ์ที่คุณติ๊กเลือก",
  regionAdminAdd: "เพิ่มผู้ดูแลภูมิภาค",
  regionAdminAddTitle: "เพิ่มผู้ดูแลภูมิภาค",
  regionAdminEditTitle: "แก้ไขผู้ดูแลภูมิภาค",
  regionAdminsEmpty: "ยังไม่มีผู้ดูแลภูมิภาค",
  regionAdminScopeAllHint: "ผู้ดูแลภูมิภาคคนนี้ครอบคลุมทุกร้านค้า รวมถึงร้านค้าที่เชื่อมต่อภายหลัง",
  regionAdminScopeSpecificHint: "ผู้ดูแลภูมิภาคคนนี้ครอบคลุมเฉพาะภูมิภาคและร้านค้าที่เลือกด้านล่าง",
  teamStructureErrorMemberInvalid: "ใช้สมาชิกคนนี้ไม่ได้: ไม่พบ ถูกปิดใช้งาน หรือบทบาทไม่มีสิทธิ์แอฟฟิลิเอตที่ตรงกัน",
  teamStructureErrorProfileExists: "สมาชิกคนนี้มีโปรไฟล์ที่ใช้งานอยู่แล้ว",
  teamStructureErrorProfileNotFound: "ไม่พบโปรไฟล์ กรุณารีเฟรชแล้วลองอีกครั้ง",
  teamStructureErrorProfileArchived: "โปรไฟล์นี้ถูกเก็บถาวรแล้ว",
  teamStructureErrorBusinessDeveloperNotFound: "ไม่พบ BD หรือ BD ถูกเก็บถาวรแล้ว",
  teamStructureErrorParentInvalid: "ไม่พบหัวหน้าทีมที่เลือก หรือถูกเก็บถาวรแล้ว",
  teamStructureErrorParentCycle: "หัวหน้าทีมรายงานต่อตัวเองหรือคนในทีมของตนเองไม่ได้",
  teamStructureErrorShopNotFound: "ร้านค้าที่เลือกบางร้านไม่มีอยู่แล้ว กรุณาเปิดตัวแก้ไขใหม่แล้วเลือกอีกครั้ง",
  teamStructureErrorInputInvalid: "ตรวจสอบชื่อและตัวเลือก แล้วลองอีกครั้ง",
  permissionsLabel: "สิทธิ์",
  permissionsHint:
    "ขอบเขตมาจากโครงสร้างทีมหรือร้านค้าที่มอบให้ ที่นี่คุณเลือกว่าบุคคลนี้ทำอะไรได้ในขอบเขตนั้น ทุกคนเปิดรายการ Creator ได้",
  permissionView: "ดูสถานะธุรกิจ",
  permissionViewHint: "พื้นที่ทำงาน บทสนทนา การดำเนินการของ AI การส่งต่อให้คน บันทึกความร่วมมือ และช่องทางติดต่อครีเอเตอร์",
  permissionOperate: "ดำเนินการสถานะธุรกิจ",
  permissionOperateHint:
    "ตรวจสอบตัวอย่าง ส่งข้อความ ตัดสินใจการดำเนินการของ AI ติดแท็ก และแก้ไขช่องทางติดต่อ ต้องเปิด “ดูสถานะธุรกิจ” ด้วย",
  permissionAllocate: "จัดสรร Creator",
  permissionAllocateHint: "มอบหมายหรือเปลี่ยนผู้รับผิดชอบ Creator ให้ BD หรือคืนเข้าพูลสาธารณะ",
  permissionViewShort: "ดู",
  permissionOperateShort: "ดำเนินการ",
  permissionAllocateShort: "จัดสรร",
  permissionCampaign: "สร้างแคมเปญ",
  permissionCampaignHint:
    "สร้างและจัดการแคมเปญของไซต์และร้านค้าที่ดูแล ไม่ว่าจะเลือกครีเอเตอร์ด้วยวิธีใด",
  permissionCampaignShort: "แคมเปญ",
  permissionAnalytics: "ดูการวิเคราะห์",
  permissionAnalyticsHint:
    "เปิดหน้าการวิเคราะห์เพื่อดูภาพรวม การสำรวจ และรายละเอียดของไซต์และร้านค้าที่ดูแล",
  permissionAnalyticsShort: "การวิเคราะห์",
  permissionNoneShort: "เฉพาะรายการ Creator",
};

export const AFFILIATE_TEAM_STRUCTURE_COPY = { en, zh, de, es, fr, id, it, th };
