trigger PreSalesLeadTrigger on Lead (before insert) {
	PreSalesLeadRoundRobin.assignLeads(Trigger.new);
}