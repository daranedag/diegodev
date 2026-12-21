import PropTypes from 'prop-types';
import GamePage from '../components/Games/GamePage';
import TantrixGame from '../components/Games/TantrixGame';

const Tantrix = ({ isDark, toggleTheme }) => (
    <GamePage isDark={isDark} toggleTheme={toggleTheme} namespace="tantrix" wide>
        <TantrixGame />
    </GamePage>
);

Tantrix.propTypes = { isDark: PropTypes.bool.isRequired, toggleTheme: PropTypes.func.isRequired };
export default Tantrix;
