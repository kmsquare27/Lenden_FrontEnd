INSERT INTO admin.admin_menu_category(
	id,  
	created_by, 
	created_date, 
	is_active, 
	name)
	VALUES (25, 'Admin', CURRENT_TIMESTAMP, true, 'Debit Card Operations');
	
	select * from admin.admin_menu_category;

INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position)
VALUES (623, 'Admin', CURRENT_TIMESTAMP, 25, 'Debit Card Operations', 
		'#', 
		18,0);
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (624, 'Admin', CURRENT_TIMESTAMP, 25, 'Dashboard', 
		'/admin/debit-card-operations/dashboard', 
		18,0);		
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (625, 'Admin', CURRENT_TIMESTAMP, 25, 'Active Card Users', 
		'/admin/debit-card-operations/active-card-users-list', 
		18,0);
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (626, 'Admin', CURRENT_TIMESTAMP, 25, 'Card Charge History', 
		'/admin/debit-card-operations/charge-card-fee-history', 
		18,0);
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (627, 'Admin', CURRENT_TIMESTAMP, 25, 'Pending Actions', 
		'/admin/debit-card-operations/maker-checker-list', 
		18,0);
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (628, 'Admin', CURRENT_TIMESTAMP, 25, 'Pending Requests', 
		'/admin/debit-card-operations/pending-request-list', 
		18,0);
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (629, 'Admin', CURRENT_TIMESTAMP, 25, 'Request History', 
		'/admin/debit-card-operations/request-history-list', 
		18,0);
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (630, 'Admin', CURRENT_TIMESTAMP, 25, 'Request Status', 
		'/admin/debit-card-operations/request-status', 
		18,0);
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (631, 'Admin', CURRENT_TIMESTAMP, 25, 'Settings -> Active Bank List', 
		'/admin/debit-card-operations/settings/active-bank-list', 
		18,0);
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (632, 'Admin', CURRENT_TIMESTAMP, 25, 'Settings -> Bank Configuration', 
		'/admin/debit-card-operations/settings/create-bank-config', 
		18,0);
		
INSERT INTO admin.admin_menu_link(
	id, created_by, created_date, category_id, 
	menu_name, menu_url, position, version)
VALUES (633, 'Admin', CURRENT_TIMESTAMP, 25, 'Transaction History', 
		'/admin/debit-card-operations/transaction-history', 
		18,0);
		
INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (701, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 623, 'Debit Card Operations', 'Y', 0, 1);

INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (702, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 624, 'Dashboard', 'Y', 701, 1);
	
INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (703, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 625, 'Active Card Users', 'Y', 0, 1);	
	
INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (704, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 626, 'Card Charge History', 'Y', 0, 1);	

INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (705, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 627, 'Pending Actions', 'Y', 0, 1);

INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (706, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 628, 'Pending Requests', 'Y', 0, 1);

INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (707, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 629, 'Request History', 'Y', 0, 1);
	
INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (708, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 630, 'Request Status', 'Y', 0, 1);
	
INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (709, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 631, 'Settings -> Active Bank List', 'Y', 0, 1);

INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (710, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 632, 'Settings -> Bank Configuration', 'Y', 0, 1);

INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (711, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 631, 'Settings -> Active Bank List', 'Y', 0, 1);

INSERT INTO admin.admin_menu(
	id, created_by, created_date, version, browse_permission, create_permission, delete_permission, link_id, menu_name, modify_permission, parent_id, role_id)
	VALUES (712, 'Admin-Service', CURRENT_TIMESTAMP, 0, 'Y', 'Y', 'Y', 633, 'Transaction History', 'Y', 0, 1);

INSERT INTO admin.menu_permission(
	id, link, method_name, permission, role_id, has_workflow)
	VALUES (90000, '/api/v1/cobranded-card-money-withdraw/client-feature-config/charge-deduction-period', 'GET', 'BROWSE', 1, false);

INSERT INTO admin.menu_permission(
	id, link, method_name, permission, role_id, has_workflow)
	VALUES (90001, '/api/v1/cobranded-card-money-withdraw/client-feature-config/list', 'GET', 'BROWSE', 1, false);
	
INSERT INTO admin.menu_permission(
	id, link, method_name, permission, role_id, has_workflow)
	VALUES (90002, '/api/v1/cobranded-card-money-withdraw/client-feature-config/create', 'POST', 'CREATE', 1, false);	
	
INSERT INTO admin.menu_permission(
	id, link, method_name, permission, role_id, has_workflow)
	VALUES (90003, '/api/v1/cobranded-card-money-withdraw/admin-portal/requisition/status-update', 'POST', 'EDIT', 1, false);	
	
INSERT INTO admin.menu_permission(
	id, link, method_name, permission, role_id, has_workflow)
	VALUES (90004, '/api/v1/cobranded-card-money-withdraw/client-feature-config/card-network-list', 'GET', 'BROWSE', 1, false);	
	
INSERT INTO admin.menu_permission(
	id, link, method_name, permission, role_id, has_workflow)
	VALUES (90005, '/api/v1/cobranded-card-money-withdraw/client-feature-config/active-bank-name-list', 'GET', 'BROWSE', 1, false);	
	
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90010, '/api/v1/cobranded-card-money-withdraw/admin-portal/card-activation-status', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90011, '/api/v1/cobranded-card-money-withdraw/admin-portal/card-list', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90012, '/api/v1/cobranded-card-money-withdraw/admin-portal/export-card-charge-history', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90013, '/api/v1/cobranded-card-money-withdraw/admin-portal/export-transaction-history', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90014, '/api/v1/cobranded-card-money-withdraw/admin-portal/transaction-history', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90015, '/api/v1/cobranded-card-money-withdraw/admin-portal/card-charge-fee-history', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90016, '/api/v1/cobranded-card-money-withdraw/admin-portal/export-card-requisition-history', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90017, '/api/v1/cobranded-card-money-withdraw/admin-portal/dashboard', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90018, '/api/v1/cobranded-card-money-withdraw/charge-config/create', 'POST', 'CREATE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90019, '/api/v1/cobranded-card-money-withdraw/charge-config/list', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90020, '/api/v1/cobranded-card-money-withdraw/charge-config/update-activity-status/{id}', 'PUT', 'EDIT', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90021, '/api/v1/cobranded-card-money-withdraw/charge-config/details/{id}', 'GET', 'BROWSE', 1, NULL, false, NULL, NULL);
INSERT INTO "admin".menu_permission
(id, link, method_name, "permission", role_id, unique_key, has_workflow, menu_operation_id, "version")
VALUES(90022, '/api/v1/cobranded-card-money-withdraw/charge-config/update/{id}', 'PUT', 'EDIT', 1, NULL, false, NULL, NULL);
















