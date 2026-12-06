import PermissionRoute from './PermissionRoute.jsx';
import Can from './Can.jsx';

/**
 * Declarative permission guard component with route and UI guard aliases attached.
 */
const PermissionGuards = (props) => <Can {...props} />;

PermissionGuards.Route = PermissionRoute;
PermissionGuards.Can = Can;

export default PermissionGuards;
