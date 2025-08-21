public with sharing class FieldsLabelController {

    // Fetching field values for a specific SObject
    @AuraEnabled
    public static String getFieldValues(String SobjectApiName) {

        //String SobjectApiName = 'Account';
        try{
            Map<String, Schema.SObjectType> schemaMap = Schema.getGlobalDescribe();
            Map<String, Schema.SObjectField> fieldMap = schemaMap.get(SobjectApiName).getDescribe().fields.getMap();

            System.debug('Field Map: ' + fieldMap);

            Map<String, String> fieldLabelMap = new Map<String, String>();
            List<Map<String,String>> fieldList = new List<Map<String,String>>();

            for(String fieldName : fieldMap.keyset()) {
                Schema.DescribeFieldResult fieldDesc = fieldMap.get(fieldName).getDescribe();
                //fieldLabelMap.put(fieldDesc.getLabel(), String.valueOf(fieldMap.get(fieldName)));
                fieldList.add(new Map<String,String>{
                    'label' => fieldDesc.getLabel(),
                    'value' => String.valueOf(fieldMap.get(fieldName))
                });
            }

            System.debug('Field Label Map: ' + fieldList);

            return JSON.serialize(fieldList);
        } catch (Exception e) {
            System.debug('Error: ' + e.getMessage());
            return e.getMessage();
        }
        
    }

    // Fetching field labels for a specific SObject based on field api name.
    @AuraEnabled
    public static String getFieldLabel(String objectApiName, List<String> fieldApiNames) {
        try {
            // Get the SObject Type
            Schema.SObjectType objectType = Schema.getGlobalDescribe().get(objectApiName);
            if (objectType == null) {
                System.debug('Object not found: ' + objectApiName);
                return null;
            }

            // Get the field map for the object
            Map<String, Schema.SObjectField> fieldMap = objectType.getDescribe().fields.getMap();

            List<Map<String,String>> fieldList = new List<Map<String,String>>();
            // Get the specific SObjectField
            for(String fieldApiName:fieldApiNames)
            {
                Schema.SObjectField specificField = fieldMap.get(fieldApiName);
                if (specificField == null) {
                    System.debug('Field not found: ' + fieldApiName + ' on object ' + objectApiName);
                    return null;
                }

                fieldList.add(new Map<String,String>{
                    'label'=>String.valueOf(specificField.getDescribe().getLabel()),
                    'fieldName'=>fieldApiName,
                    'type'=>String.valueOf(specificField.getDescribe().getType())
                });

                // Return the field label
                
            }
            System.debug('Field List Apex: ' + JSON.serialize(fieldList));
            return JSON.serialize(fieldList);

        } catch (Exception e) {
            System.debug('Error retrieving field label: ' + e.getMessage());
            return e.getMessage();
        }
    }
}