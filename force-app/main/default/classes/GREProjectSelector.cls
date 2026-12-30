public with sharing class GREProjectSelector {

    @AuraEnabled(cacheable=true)
    public static List<Project__c> getAvailableProjects() {
        return [
            SELECT Id, Name, Project_Code__c, Project_Status__c, Project_Type__c, City__c, State__c
            FROM Project__c
            WHERE Project_Status__c = 'Active'
            ORDER BY Name ASC
        ];
    }
}
