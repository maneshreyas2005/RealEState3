public with sharing class GRESiteVisitSaveController {
    private static Boolean wasOpportunityCreated = false;

    @AuraEnabled
    public static List<GRESiteVisitResponse> saveGRESiteVisit(List<GRESiteVisitRequest> requests){
        List<GRESiteVisitResponse> responses = new List<GRESiteVisitResponse>();

        for(GRESiteVisitRequest req : requests){
            GRESiteVisitResponse res = new GRESiteVisitResponse();

            try{
                saveSingleVisit(req, res);
            } catch( Exception e){
                res.success = false;
                res.errorMessage = 'Error saving GRE Site Visit: ' + e.getMessage();
            }
            responses.add(res);
        }
        return responses;
    }
    
    private static void saveSingleVisit(GRESiteVisitRequest req, GRESiteVisitResponse res){
        // ============================================
        // SCENARIO A: Existing unconverted Lead
        // SCENARIO B: New customer
        // SCENARIO C: Existing converted Contact
        // ============================================

        Id siteVisitId ;
        Id leadId= null;
        Boolean leadCreated = false;
        Id opportunityId = null;
        Boolean opportunityCreated = false;

         // Validate mandatory fields
        if (req.selectedProjectId == null) {
            throw new GRESException('Project is required.');
        }
        if (req.siteVisitDate == null) {
            throw new GRESException('Site Visit Date is required.');
        }
        if (req.greName == null) {
            throw new GRESException('GRE Name is required.');
        }
        if (req.visitStatus == null) {
            throw new GRESException('Visit Status is required.');
        }

        if(req.customerType == 'Lead' && req.customerId != null && !req.isNewCustomer){
            // SCENARIO A: Existing unconverted Lead
            Lead existingLead = [
                Select Id, Name, EMail, isConverted
                FROM Lead
                WHERE Id = :req.customerId
                LIMIT 1
            ];
            if(existingLead.IsConverted){
                throw new GRESException(' Lead is already converted. Please select a different customer or create a new one.');
            }

            Site_Visit_Info__c existingVisit = [
                SELECT Id 
                FROM Site_Visit_Info__c
                WHERE Lead__c = :req.customerId
                 AND Selected_Project__c= :req.selectedProjectId
                 AND Site_Visit_Date__c =:req.siteVisitDate
                LIMIT 1
            ];

            if (existingVisit != null) {
                throw new GRESException('A site visit already exists for this Lead and Project on this date.');
            }

            // Create Site_Visit_Info__c
            Site_Visit_Info__c svi = new Site_Visit_Info__c();
            svi.Lead__c = req.customerId;
            svi.Selected_Project__c = req.selectedProjectId;
            svi.GRE_Name__c = req.greName;
            svi.Site_Visit_Date__c = req.siteVisitDate;
            svi.Customer_Name__c = req.customerName;
            svi.Mobile_Number__c = req.customerMobile;
            svi.Email_Address__c = req.customerEmail;
            svi.Customer_Interest_Level__c = req.customerInterestLevel;
            svi.Visit_Outcome__c = req.visitOutcome;
            svi.Visit_Status__c = req.visitStatus;
            svi.Customer_Remarks__c = req.customerRemarks;

            insert svi;
            siteVisitId = svi.Id;

            // No Opportunity for unconverted Lead per requirements
        

        }

        // ============================================
        // SCENARIO B: New customer (req.isNewCustomer = true)
        // ============================================
        else if (req.isNewCustomer) {
            // Create new Lead
            Lead newLead = new Lead();
            newLead.FirstName = extractFirstName(req.customerName);
            newLead.LastName = extractLastName(req.customerName);
            newLead.Phone = req.customerMobile;
            newLead.Email = req.customerEmail;
            newLead.Company = req.customerCompany;
            newLead.Status = 'Open - Not Contacted';
            newLead.Budget__c = String.isNotBlank(req.customerBudget) ? Decimal.valueOf(req.customerBudget) : null;

            insert newLead;
            leadId = newLead.Id;
            leadCreated = true;
            siteVisitId = null; // Will be set below

            // Trigger (PreSalesLeadTrigger) auto-assigns PreSales owner via round-robin

            // Check for duplicate site visit
            Site_Visit_Info__c existingVisit = [
                SELECT Id
                FROM Site_Visit_Info__c
                WHERE Lead__c = :newLead.Id
                  AND Selected_Project__c = :req.selectedProjectId
                  AND Site_Visit_Date__c = :req.siteVisitDate
                LIMIT 1
            ];

            if (existingVisit != null) {
                throw new GRESException('A site visit already exists for this Lead and Project on this date.');
            }

            // Create Site_Visit_Info__c
            Site_Visit_Info__c svi = new Site_Visit_Info__c();
            svi.Lead__c = newLead.Id;
            svi.Selected_Project__c = req.selectedProjectId;
            svi.GRE_Name__c = req.greName;
            svi.Site_Visit_Date__c = req.siteVisitDate;
            svi.Customer_Name__c = req.customerName;
            svi.Mobile_Number__c = req.customerMobile;
            svi.Email_Address__c = req.customerEmail;
            svi.Customer_Interest_Level__c = req.customerInterestLevel;
            svi.Visit_Outcome__c = req.visitOutcome;
            svi.Visit_Status__c = req.visitStatus;
            svi.Customer_Remarks__c = req.customerRemarks;

            insert svi;
            siteVisitId = svi.Id;

            // No Opportunity for new customer per requirements
        }

        else if(req.customerType == 'Contact' && req.customerId != null){
            // SCENARIO C: Existing converted Contact
            Contact existingContact = [
                SELECT Id, AccountId
                FROM Contact
                WHERE Id = :req.customerId
                LIMIT 1
            ];

            Site_Visit_Info__c existingVisit = [
                SELECT Id 
                FROM Site_Visit_Info__c
                WHERE Related_Contact__c = :req.customerId
                 AND Selected_Project__c= :req.selectedProjectId
                 AND Site_Visit_Date__c =:req.siteVisitDate
                LIMIT 1
            ];

            if (existingVisit != null) {
                throw new GRESException('A site visit already exists for this Contact and Project on this date.');
            }

            // Create Site_Visit_Info__c
            Site_Visit_Info__c svi = new Site_Visit_Info__c();
            svi.Related_Contact__c = req.customerId;
            svi.Related_Account__c = existingContact.AccountId;
            svi.Selected_Project__c = req.selectedProjectId;
            svi.GRE_Name__c = req.greName;
            svi.Site_Visit_Date__c = req.siteVisitDate;
            svi.Customer_Name__c = req.customerName;
            svi.Mobile_Number__c = req.customerMobile;
            svi.Email_Address__c = req.customerEmail;
            svi.Customer_Interest_Level__c = req.customerInterestLevel;
            svi.Visit_Outcome__c = req.visitOutcome;
            svi.Visit_Status__c = req.visitStatus;
            svi.Customer_Remarks__c = req.customerRemarks;

            insert svi;
            siteVisitId = svi.Id;

             // Conditional Opportunity for qualified Contact
             if (isQualified(req.customerInterestLevel)) {
                opportunityId = findOrCreateOpportunity(existingContact.AccountId, req.selectedProjectId);
                 opportunityCreated = wasOpportunityCreated;
             }
        }

        // ============================================
        // Set response
        // ============================================
        res.success = true;
        res.siteVisitId = siteVisitId;
        res.siteVisitNumber = siteVisitId != null ? [SELECT Name FROM Site_Visit_Info__c WHERE Id = :siteVisitId].Name : null;
        res.leadId = leadId;
        res.leadCreated = leadCreated;
        res.opportunityId = opportunityId;
        res.opportunityCreated = opportunityCreated;
        res.errorMessage = null;
    }


     // ============================================
    // Helper: Find or create Opportunity
    // ============================================

    private static Boolean isQualified(String interestLevel){
        return interestLevel == 'Hot' || interestLevel == 'Warm';

    }

    // ============================================
    // Helper: Find or create Opportunity
    // ============================================
    private static Id findOrCreateOpportunity(Id accountId, Id projectId) {
        wasOpportunityCreated = false;

        // Check for existing Opportunity
        List<Opportunity> existingOpps = [
            SELECT Id
            FROM Opportunity
            WHERE AccountId = :accountId
              AND StageName != 'Closed Won'
              AND StageName != 'Closed Lost'
            LIMIT 1
        ];

        if (!existingOpps.isEmpty()) {
            return existingOpps[0].Id;
        }

        // Create new Opportunity
        Opportunity opp = new Opportunity();
        opp.AccountId = accountId;
        opp.Name = 'Opportunity - ' + [SELECT Name FROM Project__c WHERE Id = :projectId].Name;
        opp.StageName = 'Qualification';
        opp.CloseDate = Date.today().addMonths(3);

        insert opp;
        wasOpportunityCreated = true;

        return opp.Id;
    }

    // ============================================
    // Helper: Extract first name from full name
    // ============================================

    private static String extractFirstName(String fullName){
        if(String.isBlank(fullName)) return '';
        String[] parts = fullName.trim().split(' ');
        return parts[0];
    }

    private static String extractLastName(String fullName){
        if(String.isBlank(fullName)) return '';
        String[] parts = fullName.trim().split(' ');
        if(parts.size()>1){
            return parts[parts.size()-1];
        }
        return '';
    }

     // ============================================
    // Request class
    // ============================================
     public class GRESiteVisitRequest {
        @InvocableVariable(label='Customer Id' required=false) public Id customerId;
        @InvocableVariable(label='Customer Type' required=false) public String customerType;
        @InvocableVariable(label='Customer Name' required=false) public String customerName;
        @InvocableVariable(label='Customer Mobile' required=false) public String customerMobile;
        @InvocableVariable(label='Customer Email' required=false) public String customerEmail;
        @InvocableVariable(label='Customer Company' required=false) public String customerCompany;
        @InvocableVariable(label='Is New Customer' required=false) public Boolean isNewCustomer;
        @InvocableVariable(label='Selected Project Id' required=true) public Id selectedProjectId;
        @InvocableVariable(label='Site Visit Date' required=true) public Date siteVisitDate;
        @InvocableVariable(label='GRE Name' required=true) public Id greName;
        @InvocableVariable(label='Customer Interest Level' required=false) public String customerInterestLevel;
        @InvocableVariable(label='Visit Outcome' required=false) public String visitOutcome;
        @InvocableVariable(label='Visit Status' required=true) public String visitStatus;
        @InvocableVariable(label='Customer Remarks' required=false) public String customerRemarks;
        @InvocableVariable(label='Customer Budget' required=false) public String customerBudget;
        @InvocableVariable(label='Buying Timeline' required=false) public String buyingTimeline;
        @InvocableVariable(label='Purpose of Purchase' required=false) public String purposeOfPurchase;
        @InvocableVariable(label='Family Size' required=false) public String familySize;
        @InvocableVariable(label='Marital Status' required=false) public String maritalStatus;
        @InvocableVariable(label='Existing Property' required=false) public String existingProperty;
        @InvocableVariable(label='Customer Occupation' required=false) public String customerOccupation;
    }

    // ============================================
    // Response class
    // ============================================
    public class GRESiteVisitResponse {
        @InvocableVariable(label='Success' required=true) public Boolean success;
        @InvocableVariable(label='Site Visit Id' required=false) public Id siteVisitId;
        @InvocableVariable(label='Site Visit Number' required=false) public String siteVisitNumber;
        @InvocableVariable(label='Lead Id' required=false) public Id leadId;
        @InvocableVariable(label='Lead Created' required=false) public Boolean leadCreated;
        @InvocableVariable(label='Opportunity Id' required=false) public Id opportunityId;
        @InvocableVariable(label='Opportunity Created' required=false) public Boolean opportunityCreated;
        @InvocableVariable(label='Error Message' required=false) public String errorMessage;
    }

    // ============================================
    // Custom exception
    // ============================================
    public class GRESException extends Exception {}
}