# Klassroom

Digital school-home notebook for primary school: shows each child's unread messages and pending signatures in Gladys.

## Installation

In Gladys, open **Integrations**, then the external integrations store, search for **Klassroom** and click **Install**. Wait for the container to start.

## Configuration

Fill in the email and password of your parent account (the one used in the Klassroom app), then save. The **Test the connection** button checks them. The refresh interval is 10 minutes by default. Credentials stay in Gladys and are only sent to Klassroom.

## Usage

Click **Scan** to create one device per child, with two counters: _Unread messages_ and _Pending signatures_.

## Scenes and dashboards

**Triggers**: _New message_ and _Signature required_ (variables: child, count, title). **Action**: _Refresh Klassroom_ (outputs: children, unread_messages, pending_signatures). **Widget**: _Klassroom overview_ shows the counters per child, with a Refresh button.

## Limits

Klassroom has no documented public API: the requests are a best guess and may need adjusting. Cloud only, available worldwide.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-klassroom/issues).
