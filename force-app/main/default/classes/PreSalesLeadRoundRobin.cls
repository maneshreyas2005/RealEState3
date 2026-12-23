public class PreSalesLeadRoundRobin {

    public static void assignLeads(List<Lead> newLeads) {

        // Get eligible PreSales Executives
        List<User> eligibleUsers = [
            SELECT Id, Name
            FROM User
            WHERE IsActive = TRUE
            AND Leave_Status__c = 'Available'
            AND UserRole.Name = 'PreSales Executive'
            ORDER BY Id
        ];

        // No eligible users: don't overwrite existing Lead owner
        if (eligibleUsers.isEmpty()) {
            return;
        }

        // Lock control record to prevent concurrent assignments
        List<Lead_Assignment_Control__c> controls = [
            SELECT Id, User__c
            FROM Lead_Assignment_Control__c
            WHERE Name = 'PreSales Round Robin'
            LIMIT 1
            FOR UPDATE
        ];

        if (controls.isEmpty()) {
            for (Lead ld : newLeads) {
                ld.addError('PreSales Round Robin control record is missing.');
            }
            return;
        }

        Lead_Assignment_Control__c control = controls[0];

        Integer nextIndex = 0;

        // Find the next eligible User after the last assigned User
        if (control.User__c != null) {
            for (Integer i = 0; i < eligibleUsers.size(); i++) {
                if (eligibleUsers[i].Id == control.User__c) {
                    nextIndex = Math.mod(i + 1, eligibleUsers.size());
                    break;
                }
            }
        }

        // Assign Leads sequentially
        for (Lead ld : newLeads) {

            User selectedUser = eligibleUsers[nextIndex];

            ld.OwnerId = selectedUser.Id;
            control.User__c = selectedUser.Id;

            nextIndex = Math.mod(
                nextIndex + 1,
                eligibleUsers.size()
            );
        }

        update control;
    }
}