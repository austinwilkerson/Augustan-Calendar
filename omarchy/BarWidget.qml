import QtQuick
import Quickshell
import qs.Commons
import qs.Ui
import "Calendar.js" as Calendar

BarWidget {
    id: root
    moduleName: "io.github.austinwilkerson.augustan"
    property date now: new Date()
    readonly property var dateParts: Calendar.parts(now)
    Translations { id: strings; directory: Qt.resolvedUrl("i18n") }
    implicitWidth: button.implicitWidth
    implicitHeight: button.implicitHeight
    Timer { interval: 100; running: true; repeat: true; onTriggered: root.now = new Date() }
    WidgetButton {
        id: button
        anchors.fill: parent
        bar: root.bar
        text: root.vertical ? Calendar.time(root.now).split(':').join('\n') : Calendar.months[root.dateParts.monthIndex] + ' ' + I18n.formatNumber(root.dateParts.day) + ' · ' + Calendar.time(root.now)
        labelVisible: true
        tooltipText: strings.t("open")
        onPressed: function(b) {
            if (b === Qt.LeftButton) Quickshell.execDetached(["xdg-open", Qt.resolvedUrl("Augustan-Calendar.html").toString()])
        }
    }
}
