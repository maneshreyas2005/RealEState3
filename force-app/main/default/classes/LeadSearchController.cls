public with sharing class LeadSearchController {
    @AuraEnabled(cacheable=true)
    public static List<Lead> searchLeads(String searchKey) {
        if (String.isBlank(searchKey)) {
            return new List<Lead>();
        }

        String key = '%' + searchKey + '%';
        return [
            SELECT Id, Name, Email, Phone, Company, Budget__c
            FROM Lead
            WHERE Name LIKE :key
               OR Email LIKE :key
               OR Phone LIKE :key
            ORDER BY Name ASC
            LIMIT 50
        ];
    }

    @AuraEnabled(cacheable=true)
    public static List<Lead> searchLeadsByNameAndPhone(String firstName, String phone) {
        if (String.isBlank(firstName) && String.isBlank(phone)) {
            return new List<Lead>();
        }

        String fn = String.isNotBlank(firstName) ? '%' + firstName + '%' : null;
        String ph = String.isNotBlank(phone) ? '%' + phone + '%' : null;

        if (fn != null && ph != null) {
            return [
                SELECT Id, Name, Email, Phone, Company, Budget__c
                FROM Lead
                WHERE FirstName LIKE :fn
                  AND Phone LIKE :ph
                ORDER BY Name ASC
                LIMIT 50
            ];
        } else if (fn != null) {
            return [
                SELECT Id, Name, Email, Phone, Company, Budget__c
                FROM Lead
                WHERE FirstName LIKE :fn
                ORDER BY Name ASC
                LIMIT 50
            ];
        } else {
            return [
                SELECT Id, Name, Email, Phone, Company, Budget__c
                FROM Lead
                WHERE Phone LIKE :ph
                ORDER BY Name ASC
                LIMIT 50
            ];
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<Contact> searchContacts(String searchKey) {
        if (String.isBlank(searchKey)) {
            return new List<Contact>();
        }

        String key = '%' + searchKey + '%';
        return [
            SELECT Id, Name, Phone, Email, AccountId, Account.Name
            FROM Contact
            WHERE Phone LIKE :key
               OR Email LIKE :key
               OR Name LIKE :key
            ORDER BY Name ASC
            LIMIT 50
        ];
    }

    @AuraEnabled(cacheable=true)
    public static List<CustomerMatch> searchCustomers(String mobile, String email) {
        List<CustomerMatch> results = new List<CustomerMatch>();
        Set<String> seenIds = new Set<String>();

        String mobileSearch = String.isNotBlank(mobile) ? mobile.trim() : null;
        String emailSearch = String.isNotBlank(email) ? email.trim() : null;

        // Search Leads by mobile
        if (mobileSearch != null) {
            for (Lead l : [
                SELECT Id, Name, Phone, Email, Company, Status, IsConverted
                FROM Lead
                WHERE Phone = :mobileSearch
                LIMIT 50
            ]) {
                if (seenIds.add(l.Id)) {
                    results.add(new CustomerMatch(l.Id, l.Name, l.Phone, l.Email, l.Company, 'Lead', l.IsConverted, null));
                }
            }
        }

        // Search Contacts by mobile
        if (mobileSearch != null) {
            for (Contact c : [
                SELECT Id, Name, Phone, Email, AccountId, Account.Name
                FROM Contact
                WHERE Phone = :mobileSearch
                LIMIT 50
            ]) {
                if (seenIds.add(c.Id)) {
                    results.add(new CustomerMatch(c.Id, c.Name, c.Phone, c.Email, c.Account != null ? c.Account.Name : null, 'Contact', false, c.Account != null ? c.Account.Name : null));
                }
            }
        }

        // Search by email (if provided and not already found)
        if (emailSearch != null) {
            for (Lead l : [
                SELECT Id, Name, Phone, Email, Company, Status, IsConverted
                FROM Lead
                WHERE Email = :emailSearch
                AND Id NOT IN :seenIds
                LIMIT 50
            ]) {
                if (seenIds.add(l.Id)) {
                    results.add(new CustomerMatch(l.Id, l.Name, l.Phone, l.Email, l.Company, 'Lead', l.IsConverted, null));
                }
            }
            for (Contact c : [
                SELECT Id, Name, Phone, Email, AccountId, Account.Name
                FROM Contact
                WHERE Email = :emailSearch
                AND Id NOT IN :seenIds
                LIMIT 50
            ]) {
                if (seenIds.add(c.Id)) {
                    results.add(new CustomerMatch(c.Id, c.Name, c.Phone, c.Email, c.Account != null ? c.Account.Name : null, 'Contact', false, c.Account != null ? c.Account.Name : null));
                }
            }
        }

        console.log('Search results count: ' + results.size());

        return results;
    }

    public class CustomerMatch {
        @AuraEnabled public String id;
        @AuraEnabled public String name;
        @AuraEnabled public String phone;
        @AuraEnabled public String email;
        @AuraEnabled public String company;
        @AuraEnabled public String accountName;
        @AuraEnabled public String type;
        @AuraEnabled public Boolean isConverted;
        @AuraEnabled public String displayLabel;

        public CustomerMatch(String id, String name, String phone, String email, String company, String type, Boolean isConverted, String accountName) {
            this.id = id;
            this.name = name;
            this.phone = phone;
            this.email = email;
            this.company = company;
            this.accountName = accountName;
            this.type = type;
            this.isConverted = isConverted;

            String label = name;
            if (type == 'Contact' && accountName != null) {
                label += ' (' + accountName + ')';
            } else if (type == 'Lead' && company != null) {
                label += ' (' + company + ')';
            }
            label += ' - ' + type;
            this.displayLabel = label;
        }
    }
}
