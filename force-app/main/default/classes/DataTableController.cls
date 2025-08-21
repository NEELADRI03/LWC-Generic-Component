public with sharing class DataTableController {
    @AuraEnabled
    public static List<SObject> getData(String objectName, String limitsize, List<String> fields) {

        String query = 'SELECT ' + String.join(fields, ', ') + ' FROM ' + objectName + ' LIMIT ' + limitsize;
        return Database.query(query);

    }

}