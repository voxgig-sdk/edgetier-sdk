"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_path_1 = __importDefault(require("node:path"));
const Fs = __importStar(require("node:fs"));
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const live_runner_1 = require("../../live-runner");
const live_entity_1 = require("../../live-entity");
const __1 = require("../../..");
const utility_1 = require("../../utility");
(0, utility_1.loadEnvLocal)(__dirname + '/../../../../.env.local');
(0, node_test_1.describe)('InteractionEntity', async () => {
    // Per-test live pacing. Delay is read from sdk-test-control.json's
    // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
    (0, node_test_1.afterEach)((0, utility_1.liveDelay)('EDGETIER_TEST_LIVE'));
    (0, node_test_1.test)('instance', async () => {
        const testsdk = __1.EdgetierSDK.test();
        const ent = testsdk.Interaction();
        (0, node_assert_1.default)(null != ent);
    });
    (0, node_test_1.test)('validate', async (t) => {
        if (null == __1.config.feature?.validate) {
            t.skip('feature not present in this SDK: validate');
            return;
        }
        const client = __1.EdgetierSDK.test(undefined, { feature: { validate: { active: true } } });
        await node_assert_1.default.rejects(client.Interaction().load({ "id": 1 }), (err) => 'validate_failed' === err.code);
    });
    (0, node_test_1.test)('basic', async (t) => {
        const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE;
        for (const op of ['create', 'update', 'load']) {
            if (!live && (0, utility_1.maybeSkipControl)(t, 'entityOp', 'interaction.' + op, live))
                return;
        }
        const setup = basicSetup();
        if (setup.live) {
            return (0, live_entity_1.runLiveEntity)(setup, { "active": true, "alias": { "field": {} }, "fields": { "agentId": { "a": true, "fo": "uuid", "h": "Agent Id", "n": "agentId", "r": false, "sh": "Agent that handled the interaction.", "t": "`$STRING`", "key$": "agentId", "index$": 0 }, "blockedDateTime": { "a": true, "fo": "date-time", "h": "Blocked Date Time", "n": "blockedDateTime", "r": false, "sh": "Time at which an interaction entered a blocked or snoozed state.", "t": "`$STRING`", "key$": "blockedDateTime", "index$": 1 }, "clientId": { "a": true, "fo": "uuid", "h": "Client Id", "n": "clientId", "r": false, "t": "`$STRING`", "key$": "clientId", "index$": 2 }, "contactId": { "a": true, "fo": "uuid", "h": "Contact Id", "n": "contactId", "r": false, "t": "`$STRING`", "key$": "contactId", "index$": 3 }, "contentCleaned": { "a": true, "h": "Content Cleaned", "n": "contentCleaned", "r": false, "t": "`$STRING`", "key$": "contentCleaned", "index$": 4 }, "contentPlain": { "a": true, "h": "Content Plain", "n": "contentPlain", "r": false, "t": "`$STRING`", "key$": "contentPlain", "index$": 5 }, "endDateTime": { "a": true, "fo": "date-time", "h": "End Date Time", "n": "endDateTime", "r": false, "sh": "Time at which the interaction ended.", "t": "`$STRING`", "key$": "endDateTime", "index$": 6 }, "enterQueueDateTime": { "a": true, "fo": "date-time", "h": "Enter Queue Date Time", "n": "enterQueueDateTime", "r": false, "sh": "Time at which the interaction entered the queue.", "t": "`$STRING`", "key$": "enterQueueDateTime", "index$": 7 }, "exitQueueDateTime": { "a": true, "fo": "date-time", "h": "Exit Queue Date Time", "n": "exitQueueDateTime", "r": false, "sh": "Time at which the interaction exited the queue, and was routed to an agent or abandoned.", "t": "`$STRING`", "key$": "exitQueueDateTime", "index$": 8 }, "externalReference": { "a": true, "h": "External Reference", "n": "externalReference", "op": { "create": { "req": true, "type": "`$STRING`" } }, "r": false, "sh": "JSON object containing enough information to match the interaction with the external system it is coming from.", "t": "`$STRING`", "key$": "externalReference", "index$": 9 }, "handleDateTime": { "a": true, "fo": "date-time", "h": "Handle Date Time", "n": "handleDateTime", "r": false, "sh": "Time at which the agent/bot finished handling the interaction.", "t": "`$STRING`", "key$": "handleDateTime", "index$": 10 }, "interactionId": { "a": true, "fo": "uuid", "h": "Interaction Id", "n": "interactionId", "r": false, "t": "`$STRING`", "key$": "interactionId", "index$": 11 }, "interactionMessages": { "a": true, "h": "Interaction Messages", "n": "interactionMessages", "r": false, "sh": "Messages sent on an interaction.", "t": "`$ARRAY`", "key$": "interactionMessages", "index$": 12 }, "interactionMetrics": { "a": true, "h": "Interaction Metrics", "n": "interactionMetrics", "r": false, "sh": "Metrics associated to an interaction.", "t": "`$ANY`", "key$": "interactionMetrics", "index$": 13 }, "interactionState": { "a": true, "h": "Interaction State", "n": "interactionState", "r": false, "t": "`$STRING`", "key$": "interactionState", "index$": 14 }, "interactionType": { "a": true, "h": "Interaction Type", "n": "interactionType", "op": { "create": { "req": true, "type": "`$STRING`" } }, "r": false, "sh": "Whether the interaction is a call, chat email...", "t": "`$STRING`", "key$": "interactionType", "index$": 15 }, "interactionVariableValues": { "a": true, "h": "Interaction Variable Values", "n": "interactionVariableValues", "r": false, "sh": "Values for interaction variables.", "t": "`$ARRAY`", "key$": "interactionVariableValues", "index$": 16 }, "languageIsoCode": { "a": true, "h": "Language Iso Code", "n": "languageIsoCode", "r": false, "sh": "Language ISO code of the interaction.", "t": "`$STRING`", "key$": "languageIsoCode", "index$": 17 }, "senderEmail": { "a": true, "h": "Sender Email", "n": "senderEmail", "r": false, "sh": "Email address of the customer that submitted the interaction.", "t": "`$STRING`", "key$": "senderEmail", "index$": 18 }, "senderName": { "a": true, "h": "Sender Name", "n": "senderName", "r": false, "sh": "Name of the customer that submitted the interaction.", "t": "`$STRING`", "key$": "senderName", "index$": 19 }, "senderPhoneNumber": { "a": true, "h": "Sender Phone Number", "n": "senderPhoneNumber", "r": false, "sh": "Customer phone number", "t": "`$STRING`", "key$": "senderPhoneNumber", "index$": 20 }, "senderReference": { "a": true, "h": "Sender Reference", "n": "senderReference", "r": false, "sh": "Identifier of the customer that submitted the interaction.", "t": "`$STRING`", "key$": "senderReference", "index$": 21 }, "startDateTime": { "a": true, "fo": "date-time", "h": "Start Date Time", "n": "startDateTime", "op": { "create": { "req": true, "type": "`$STRING`" } }, "r": false, "sh": "Time at which the interaction started.", "t": "`$STRING`", "key$": "startDateTime", "index$": 22 }, "subject": { "a": true, "h": "Subject", "n": "subject", "op": { "create": { "req": true, "type": "`$STRING`" } }, "r": false, "sh": "Email subject line or chat context.", "t": "`$STRING`", "key$": "subject", "index$": 23 }, "surveyedInteractionId": { "a": true, "fo": "uuid", "h": "Surveyed Interaction Id", "n": "surveyedInteractionId", "r": false, "sh": "For Survey interactions, parent interaction that started this survey.", "t": "`$STRING`", "key$": "surveyedInteractionId", "index$": 24 }, "tags": { "a": true, "h": "Tags", "n": "tags", "r": false, "sh": "Tags associated to an interaction.", "t": "`$OBJECT`", "key$": "tags", "index$": 25 }, "url": { "a": true, "h": "Url", "n": "url", "op": { "create": { "req": true, "type": "`$STRING`" } }, "r": false, "sh": "URL from the external source.", "t": "`$STRING`", "key$": "url", "index$": 26 } }, "id": { "field": "interactionId", "name": "id" }, "name": "interaction", "op": { "create": { "input": "data", "name": "create", "points": [{ "a": true, "bf": ["agentId", "blockedDateTime", "endDateTime", "enterQueueDateTime", "exitQueueDateTime", "externalReference", "handleDateTime", "interactionMessages", "interactionMetrics", "interactionType", "interactionVariableValues", "languageIsoCode", "senderEmail", "senderName", "senderPhoneNumber", "senderReference", "startDateTime", "subject", "surveyedInteractionId", "tags", "url"], "co": { "id": "POST /interactions", "source": "openapi3", "version": 2 }, "g": {}, "k": "http", "m": "POST", "o": "/interactions", "q": {}, "r": {}, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "interactions" }], "t": { "req": "`reqdata`", "res": "`body`" }, "index$": 0 }], "key$": "create" }, "load": { "input": "data", "name": "load", "points": [{ "a": true, "co": { "id": "GET /interactions/{interaction_id}", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "id", "or": "interaction_id", "r": true, "t": "`$STRING`", "index$": 0 }] }, "k": "http", "m": "GET", "o": "/interactions/{interaction_id}", "q": { "exist": ["id"] }, "r": { "param": { "interaction_id": "id" } }, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "interactions" }, { "var": "id" }], "t": { "req": "`reqdata`", "res": "`body`" }, "index$": 0 }], "key$": "load" }, "update": { "input": "data", "name": "update", "points": [{ "a": true, "bf": ["agentId", "blockedDateTime", "endDateTime", "enterQueueDateTime", "exitQueueDateTime", "externalReference", "handleDateTime", "interactionMessages", "interactionMetrics", "interactionType", "interactionVariableValues", "languageIsoCode", "senderEmail", "senderName", "senderPhoneNumber", "senderReference", "startDateTime", "subject", "surveyedInteractionId", "tags", "url"], "co": { "id": "PATCH /interactions/{interaction_id}", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "id", "or": "interaction_id", "r": true, "t": "`$STRING`", "index$": 0 }] }, "k": "http", "m": "PATCH", "o": "/interactions/{interaction_id}", "q": { "exist": ["id"] }, "r": { "param": { "interaction_id": "id" } }, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "interactions" }, { "var": "id" }], "t": { "req": "`reqdata`", "res": "`body`" }, "index$": 0 }], "key$": "update" } }, "relations": { "ancestors": [] }, "key$": "interaction", "fact": { "desc": { "cell": "One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.", "code": "`One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.`", "codecell": "`One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.`", "flat": "One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.", "inline": "One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.", "label": "One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.", "link": "One%20conversation%20with%20a%20customer%20%28a%20chat,%20email,%20call,%20survey,%20messaging%20or%20social%20media%20exchange%29%20with%20its%20messages,%20tags,%20variables%20and%20agent:%20store%20one,%20read%20one,%20or%20change%20one.", "raw": "One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.", "text": "One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.", "vendor": false } }, "name__orig": "interaction", "Name": "Interaction", "name_": "interaction", "name-": "interaction", "NAME": "INTERACTION", "index$": 5 }, { "active": true, "entity": "interaction", "key$": "BasicInteractionFlow", "kind": "basic", "name": "BasicInteractionFlow", "param": {}, "step": [{ "a": true, "d": {}, "i": { "ref": "interaction_ref01" }, "m": {}, "o": "create", "s": [], "v": [], "index$": 0 }, { "a": true, "d": {}, "i": { "ref": "interaction_ref01", "srcdatavar": "interaction_ref01_data", "suffix": "_up0", "textfield": "agentId" }, "m": {}, "o": "update", "s": [{ "apply": "TextFieldMark", "def": { "mark": "Mark01-interaction_ref01" } }], "v": [], "index$": 1 }, { "a": true, "d": {}, "i": { "ref": "interaction_ref01", "srcdatavar": "interaction_ref01_data", "suffix": "_dt0" }, "m": { "id": "interaction01" }, "o": "load", "s": [], "v": [{ "apply": "TextFieldMark", "def": { "mark": "Mark01-interaction_ref01" } }], "index$": 2, "route": "GET /interactions/{interaction_id}", "record": {} }] }, 'Interaction', { "POST /interactions": { "protocol": "http", "requestBody": { "content": { "application/json": { "schema": { "title": "PostInteractionSchema", "required": ["externalReference", "interactionType", "startDateTime", "subject", "url"], "type": "object", "properties": { "interactionType": { "title": "Interactiontype", "type": "string", "description": "Whether the interaction is a call, chat email...", "enum": ["chat", "email", "call", "survey", "messaging", "social_media"], "key$": "interactionType" }, "subject": { "title": "Subject", "type": "string", "description": "Email subject line or chat context.", "key$": "subject" }, "externalReference": { "title": "Externalreference", "minLength": 1, "type": "string", "description": "JSON object containing enough information to match the interaction with the external system it is coming from.", "key$": "externalReference" }, "url": { "title": "Url", "minLength": 1, "type": "string", "description": "URL from the external source.", "key$": "url" }, "startDateTime": { "title": "Startdatetime", "type": "string", "description": "Time at which the interaction started.", "format": "date-time", "key$": "startDateTime" }, "endDateTime": { "title": "Enddatetime", "type": "string", "description": "Time at which the interaction ended.", "format": "date-time", "key$": "endDateTime" }, "enterQueueDateTime": { "title": "Enterqueuedatetime", "type": "string", "description": "Time at which the interaction entered the queue.", "format": "date-time", "key$": "enterQueueDateTime" }, "exitQueueDateTime": { "title": "Exitqueuedatetime", "type": "string", "description": "Time at which the interaction exited the queue, and was routed to an agent or abandoned.", "format": "date-time", "key$": "exitQueueDateTime" }, "blockedDateTime": { "title": "Blockeddatetime", "type": "string", "description": "Time at which an interaction entered a blocked or snoozed state.", "format": "date-time", "key$": "blockedDateTime" }, "handleDateTime": { "title": "Handledatetime", "type": "string", "description": "Time at which the agent/bot finished handling the interaction.", "format": "date-time", "key$": "handleDateTime" }, "senderReference": { "title": "Senderreference", "minLength": 1, "type": "string", "description": "Identifier of the customer that submitted the interaction.", "key$": "senderReference" }, "senderEmail": { "title": "Senderemail", "minLength": 1, "type": "string", "description": "Email address of the customer that submitted the interaction.", "key$": "senderEmail" }, "senderName": { "title": "Sendername", "minLength": 1, "type": "string", "description": "Name of the customer that submitted the interaction.", "key$": "senderName" }, "languageIsoCode": { "title": "Languageisocode", "type": "string", "description": "Language ISO code of the interaction.", "key$": "languageIsoCode" }, "interactionMetrics": { "title": "Interactionmetrics", "description": "Metrics associated to an interaction.", "allOf": [{ "title": "InteractionMetricSchema", "type": "object", "properties": { "customerSatisfaction": {}, "queueTimeSeconds": {}, "handlingTimeSeconds": {}, "netPromoterScore": {}, "firstResponseTimeSeconds": {}, "meanResponseSeconds": {}, "isQueryResolved": {}, "messagesCount": {}, "agentMessagesCount": {}, "botMessagesCount": {}, "customerMessagesCount": {}, "agentSatisfaction": {}, "agentFirstResponseTimeSeconds": {}, "agentScore": {}, "meanCustomerResponseTimeSeconds": {}, "maximumAgentResponseTimeSeconds": {}, "isWithinServiceLevelAgreement": {}, "netPromoterScorePrediction": {} }, "x-ref": "#/components/schemas/InteractionMetricSchema" }], "default": {}, "key$": "interactionMetrics" }, "tags": { "title": "Tags", "type": "object", "additionalProperties": { "type": "array", "items": { "type": "string" } }, "description": "Tags associated to an interaction.", "example": { "tag_group_name_1": ["tag_1", "tag_2"], "tag_group_name_2": ["tag_3", "tag_4"] }, "default": {}, "key$": "tags" }, "interactionMessages": { "title": "Interactionmessages", "type": "array", "description": "Messages sent on an interaction.", "items": { "title": "MessageSchema", "required": ["direction", "message", "sendDateTime"], "type": "object", "properties": { "message": { "title": "Message", "type": "string", "description": "Content of the message." }, "direction": { "title": "Direction", "type": "string", "description": "Direction of the message (Inbound/Outbound)." }, "sendDateTime": { "title": "Senddatetime", "type": "string", "description": "Time at which the message was send.", "format": "date-time" }, "isBot": { "title": "Isbot", "type": "boolean", "description": "Flag that indicates if the message was produced by a BOT.", "default": false }, "order": { "title": "Order", "type": "integer", "description": "Order of the message, used in case multiple messages are sent at the same time" }, "agentId": { "title": "Agentid", "minLength": 1, "type": "string", "description": "Agent that sent the message.", "format": "uuid" }, "tags": { "title": "Tags", "type": "object", "additionalProperties": {}, "description": "Tags associated with an interaction message.", "example": {}, "default": {} }, "messageType": { "title": "Messagetype", "type": "string", "description": "Type of message (Status/Standard).", "default": "2" }, "externalReference": { "title": "Externalreference", "minLength": 1, "type": "string", "description": "External reference of the integration message." } }, "x-ref": "#/components/schemas/MessageSchema" }, "default": [], "key$": "interactionMessages" }, "agentId": { "title": "Agentid", "minLength": 1, "type": "string", "description": "Agent that handled the interaction.", "format": "uuid", "key$": "agentId" }, "surveyedInteractionId": { "title": "Surveyedinteractionid", "minLength": 1, "type": "string", "description": "For Survey interactions, parent interaction that started this survey.", "format": "uuid", "key$": "surveyedInteractionId" }, "interactionVariableValues": { "title": "Interactionvariablevalues", "type": "array", "description": "Values for interaction variables.", "items": { "title": "VariableValuesSchema", "required": ["interactionVariableId", "value"], "type": "object", "properties": { "interactionVariableId": { "title": "Interactionvariableid", "minLength": 1, "type": "string", "description": "The interaction variable owner of the interaction variable value.", "format": "uuid" }, "value": { "title": "Value", "minLength": 1, "type": "string", "description": "Value to save" } }, "x-ref": "#/components/schemas/VariableValuesSchema" }, "default": [], "key$": "interactionVariableValues" }, "senderPhoneNumber": { "title": "Senderphonenumber", "type": "string", "description": "Customer phone number", "key$": "senderPhoneNumber" } }, "x-ref": "#/components/schemas/PostInteractionSchema" } } }, "required": true }, "parameters": [] }, "GET /interactions/{interaction_id}": { "protocol": "http", "parameters": [{ "name": "interaction_id", "in": "path", "description": "ID of the interaction to retrieve.", "required": true, "schema": { "type": "string" }, "index$": 0 }] }, "PATCH /interactions/{interaction_id}": { "protocol": "http", "requestBody": { "content": { "application/json": { "schema": { "title": "PatchInteractionSchema", "type": "object", "properties": { "interactionType": { "title": "Interactiontype", "type": "string", "description": "Whether the interaction is a call, chat, email...", "enum": ["chat", "email", "call", "survey", "messaging", "social_media"], "key$": "interactionType" }, "subject": { "title": "Subject", "type": "string", "description": "Email subject line or chat context.", "key$": "subject" }, "externalReference": { "title": "Externalreference", "minLength": 1, "type": "string", "description": "JSON object containing enough information to match the interaction with the external system it is coming from.", "key$": "externalReference" }, "url": { "title": "Url", "minLength": 1, "type": "string", "description": "URL from the external source.", "key$": "url" }, "startDateTime": { "title": "Startdatetime", "type": "string", "description": "Time at which the interaction started.", "format": "date-time", "key$": "startDateTime" }, "endDateTime": { "title": "Enddatetime", "type": "string", "description": "Time at which the interaction ended.", "format": "date-time", "key$": "endDateTime" }, "enterQueueDateTime": { "title": "Enterqueuedatetime", "type": "string", "description": "Time at which the interaction entered the queue.", "format": "date-time", "key$": "enterQueueDateTime" }, "exitQueueDateTime": { "title": "Exitqueuedatetime", "type": "string", "description": "Time at which the interaction exited the queue, and was routed to an agent or abandoned.", "format": "date-time", "key$": "exitQueueDateTime" }, "blockedDateTime": { "title": "Blockeddatetime", "type": "string", "description": "Time at which an interaction entered a blocked or snoozed state.", "format": "date-time", "key$": "blockedDateTime" }, "handleDateTime": { "title": "Handledatetime", "type": "string", "description": "Time at which the agent/bot finished handling the interaction.", "format": "date-time", "key$": "handleDateTime" }, "senderReference": { "title": "Senderreference", "minLength": 1, "type": "string", "description": "Identifier of the customer that submitted the interaction.", "key$": "senderReference" }, "senderEmail": { "title": "Senderemail", "minLength": 1, "type": "string", "description": "Email address of the customer that submitted the interaction.", "key$": "senderEmail" }, "senderName": { "title": "Sendername", "minLength": 1, "type": "string", "description": "Name of the customer that submitted the interaction.", "key$": "senderName" }, "languageIsoCode": { "title": "Languageisocode", "type": "string", "description": "Language ISO code of the interaction.", "key$": "languageIsoCode" }, "interactionMetrics": { "title": "Interactionmetrics", "description": "Metrics associated to an interaction.", "allOf": [{ "title": "InteractionMetricSchema", "type": "object", "properties": { "customerSatisfaction": {}, "queueTimeSeconds": {}, "handlingTimeSeconds": {}, "netPromoterScore": {}, "firstResponseTimeSeconds": {}, "meanResponseSeconds": {}, "isQueryResolved": {}, "messagesCount": {}, "agentMessagesCount": {}, "botMessagesCount": {}, "customerMessagesCount": {}, "agentSatisfaction": {}, "agentFirstResponseTimeSeconds": {}, "agentScore": {}, "meanCustomerResponseTimeSeconds": {}, "maximumAgentResponseTimeSeconds": {}, "isWithinServiceLevelAgreement": {}, "netPromoterScorePrediction": {} }, "x-ref": "#/components/schemas/InteractionMetricSchema" }], "default": {}, "key$": "interactionMetrics" }, "tags": { "title": "Tags", "type": "object", "additionalProperties": { "type": "array", "items": { "type": "string" } }, "description": "Tags associated to an interaction.", "example": { "tag_group_name_1": ["tag_1", "tag_2"], "tag_group_name_2": ["tag_3", "tag_4"] }, "default": {}, "key$": "tags" }, "interactionMessages": { "title": "Interactionmessages", "type": "array", "description": "Messages sent on an interaction.", "items": { "title": "MessageSchema", "required": ["direction", "message", "sendDateTime"], "type": "object", "properties": { "message": { "title": "Message", "type": "string", "description": "Content of the message." }, "direction": { "title": "Direction", "type": "string", "description": "Direction of the message (Inbound/Outbound)." }, "sendDateTime": { "title": "Senddatetime", "type": "string", "description": "Time at which the message was send.", "format": "date-time" }, "isBot": { "title": "Isbot", "type": "boolean", "description": "Flag that indicates if the message was produced by a BOT.", "default": false }, "order": { "title": "Order", "type": "integer", "description": "Order of the message, used in case multiple messages are sent at the same time" }, "agentId": { "title": "Agentid", "minLength": 1, "type": "string", "description": "Agent that sent the message.", "format": "uuid" }, "tags": { "title": "Tags", "type": "object", "additionalProperties": {}, "description": "Tags associated with an interaction message.", "example": {}, "default": {} }, "messageType": { "title": "Messagetype", "type": "string", "description": "Type of message (Status/Standard).", "default": "2" }, "externalReference": { "title": "Externalreference", "minLength": 1, "type": "string", "description": "External reference of the integration message." } }, "x-ref": "#/components/schemas/MessageSchema" }, "default": [], "key$": "interactionMessages" }, "agentId": { "title": "Agentid", "minLength": 1, "type": "string", "description": "Agent that handled the interaction.", "format": "uuid", "key$": "agentId" }, "surveyedInteractionId": { "title": "Surveyedinteractionid", "minLength": 1, "type": "string", "description": "For Survey interactions, parent interaction that started this survey.", "format": "uuid", "key$": "surveyedInteractionId" }, "interactionVariableValues": { "title": "Interactionvariablevalues", "type": "array", "description": "Values for interaction variables.", "items": { "title": "VariableValuesSchema", "required": ["interactionVariableId", "value"], "type": "object", "properties": { "interactionVariableId": { "title": "Interactionvariableid", "minLength": 1, "type": "string", "description": "The interaction variable owner of the interaction variable value.", "format": "uuid" }, "value": { "title": "Value", "minLength": 1, "type": "string", "description": "Value to save" } }, "x-ref": "#/components/schemas/VariableValuesSchema" }, "default": [], "key$": "interactionVariableValues" }, "senderPhoneNumber": { "title": "Senderphonenumber", "type": "string", "description": "Customer phone number", "key$": "senderPhoneNumber" } }, "x-ref": "#/components/schemas/PatchInteractionSchema" } } }, "required": true }, "parameters": [{ "name": "interaction_id", "in": "path", "description": "ID for the interaction to update.", "required": true, "style": "simple", "explode": false, "schema": { "type": "string" }, "index$": 0 }] } }, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? { "interaction.create.0": "GET-only live run: needs POST /interactions", "interaction.update.1": "GET-only live run: needs PATCH /interactions/{interaction_id}", "interaction.load.2": "GET-only live run: reads a record only interaction.create.0 gives" } : {});
        }
        const client = setup.client;
        const struct = setup.struct;
        const isempty = struct.isempty;
        const select = struct.select;
        // CREATE
        const interaction_ref01_ent = client.Interaction();
        let interaction_ref01_data = setup.data.new.interaction['interaction_ref01'];
        interaction_ref01_data = (await interaction_ref01_ent.create(interaction_ref01_data)).data();
        (0, node_assert_1.default)(null != interaction_ref01_data.interactionId);
        // UPDATE
        const interaction_ref01_data_up0 = {};
        interaction_ref01_data_up0.id = interaction_ref01_data.interactionId;
        const interaction_ref01_markdef_up0 = { name: 'agentId', value: 'Mark01-interaction_ref01_' + setup.now };
        interaction_ref01_data_up0[interaction_ref01_markdef_up0.name] = interaction_ref01_markdef_up0.value;
        const interaction_ref01_resdata_up0 = (await interaction_ref01_ent.update(interaction_ref01_data_up0)).data();
        (0, node_assert_1.default)(interaction_ref01_resdata_up0.interactionId === interaction_ref01_data_up0.id);
        (0, node_assert_1.default)(interaction_ref01_resdata_up0[interaction_ref01_markdef_up0.name] === interaction_ref01_markdef_up0.value);
        // LOAD
        const interaction_ref01_match_dt0 = {};
        interaction_ref01_match_dt0.id = interaction_ref01_data.interactionId;
        const interaction_ref01_data_dt0 = (await interaction_ref01_ent.load(interaction_ref01_match_dt0)).data();
        (0, node_assert_1.default)(interaction_ref01_data_dt0.interactionId === interaction_ref01_data.interactionId);
    });
    // <[SLOT:file]>
});
// main.kit.test.live.strict is true (the default is true): a live
// request that fails, or a live test missing an input it needs,
// fails the test.
// An account with no record for a test to read skips it either way.
const LIVE_STRICT = true;
function basicSetup(extra) {
    // TODO: fix test def options
    const options = {}; // null
    // TODO: needs test utility to resolve path
    const entityDataFile = node_path_1.default.resolve(__dirname, '../../../../.sdk/test/entity/interaction/InteractionTestData.json');
    // TODO: file ready util needed?
    const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8');
    // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
    const entityData = JSON.parse(entityDataSource);
    for (const rec of Object.values(entityData.existing?.["interaction"] ?? {})) {
        if (null != rec?.id)
            rec.interactionId = rec.id;
    }
    options.entity = entityData.existing;
    let client = __1.EdgetierSDK.test(options, extra);
    const struct = client.utility().struct;
    const merge = struct.merge;
    const transform = struct.transform;
    let idmap = transform(['interaction01', 'interaction02', 'interaction03'], {
        '`$PACK`': ['', {
                '`$KEY`': '`$COPY`',
                '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
            }]
    });
    const env = (0, utility_1.envOverride)({
        'EDGETIER_TEST_INTERACTION_ENTID': idmap,
        'EDGETIER_TEST_LIVE': 'FALSE',
        'EDGETIER_TEST_EXPLAIN': 'FALSE',
        'EDGETIER_APIKEY': '',
    });
    idmap = env['EDGETIER_TEST_INTERACTION_ENTID'];
    const live = 'TRUE' === env.EDGETIER_TEST_LIVE;
    const transport = (0, live_runner_1.createLiveTransport)();
    if (live) {
        const rawIds = process.env['EDGETIER_TEST_INTERACTION_ENTID'];
        idmap = rawIds && rawIds.trim() ? JSON.parse(rawIds) : {};
        if (!idmap || Array.isArray(idmap) || typeof idmap !== 'object') {
            throw new Error('Live ENTID must be a JSON object');
        }
        client = new __1.EdgetierSDK(merge([
            // FIRST, so the generated fields below win: sdk-test-control.json's
            // test.client.options adds to the live client, it does not redirect it.
            (0, utility_1.liveClientOptions)(),
            {
                apikey: env.EDGETIER_APIKEY,
            },
            // 'extra || {}', not a bare 'extra': struct.merge returns UNDEFINED when the
            // last entry is undefined, and basicSetup is normally called with no
            // argument at all - so a bare 'extra' silently discarded the apikey
            // and server values above and handed the SDK undefined. Harmless
            // while there was nothing in that object; not harmless now.
            extra || {},
            { system: { fetch: transport.fetch } }
        ]));
    }
    const setup = {
        idmap,
        env,
        options,
        client,
        struct,
        data: entityData,
        explain: 'TRUE' === env.EDGETIER_TEST_EXPLAIN,
        live,
        transport,
        now: Date.now(),
    };
    return setup;
}
//# sourceMappingURL=InteractionEntity.test.js.map