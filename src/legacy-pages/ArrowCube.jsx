import PropTypes from 'prop-types';
import GamePage from '../components/Games/GamePage';
import ArrowCubeGame from '../components/Games/ArrowCubeGame';

const ArrowCube = ({ isDark, toggleTheme }) => (
    <GamePage isDark={isDark} toggleTheme={toggleTheme} namespace="arrowCube">
        <ArrowCubeGame isDark={isDark} />
    </GamePage>
);

ArrowCube.propTypes = { isDark: PropTypes.bool.isRequired, toggleTheme: PropTypes.func.isRequired };
export default ArrowCube;
