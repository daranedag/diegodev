import { Routes, Route } from 'react-router-dom';
import Home from '../legacy-pages/Home';
import Bio from '../legacy-pages/Bio';
import CV from '../legacy-pages/CV';
import Portfolio from '../legacy-pages/Portfolio';
import Blog from '../legacy-pages/Blog';
import BlogPost from '../legacy-pages/BlogPost';
import Kanban from '../legacy-pages/Kanban';
import Places from '../legacy-pages/Places';
import MtgAgent from '../legacy-pages/MtgAgent';
import ArrowCube from '../legacy-pages/ArrowCube';
import Wordle from '../legacy-pages/Wordle';
import Cryptogram from '../legacy-pages/Cryptogram';
import Tantrix from '../legacy-pages/Tantrix';
import NotFound from '../legacy-pages/NotFound';
import PropTypes from 'prop-types';

const AppRouter = ({ isDark, toggleTheme }) => {
    return (
        <Routes>
            <Route path="/" element={<Home isDark={isDark} toggleTheme={toggleTheme} />} />
            <Route
                path="/pages/Bio.jsx"
                element={<Bio isDark={isDark} toggleTheme={toggleTheme} />}
            />
            <Route
                path="/pages/CV.jsx"
                element={<CV isDark={isDark} toggleTheme={toggleTheme} />}
            />
            <Route
                path="/pages/Portfolio.jsx"
                element={<Portfolio isDark={isDark} toggleTheme={toggleTheme} />}
            />
            <Route
                path="/pages/Blog.jsx"
                element={<Blog isDark={isDark} toggleTheme={toggleTheme} />}
            />
            <Route
                path="/pages/blog/:slug"
                element={<BlogPost isDark={isDark} toggleTheme={toggleTheme} />}
            />
            <Route path="/bio" element={<Bio isDark={isDark} toggleTheme={toggleTheme} />} />
            <Route path="/cv" element={<CV isDark={isDark} toggleTheme={toggleTheme} />} />
            <Route path="/portfolio" element={<Portfolio isDark={isDark} toggleTheme={toggleTheme} />} />
            <Route path="/blog" element={<Blog isDark={isDark} toggleTheme={toggleTheme} />} />
            <Route path="/blog/:slug" element={<BlogPost isDark={isDark} toggleTheme={toggleTheme} />} />
            <Route path="/kanban" element={<Kanban isDark={isDark} toggleTheme={toggleTheme} />} />
            <Route path="/places" element={<Places isDark={isDark} toggleTheme={toggleTheme} />} />
            <Route path="/mtg" element={<MtgAgent isDark={isDark} toggleTheme={toggleTheme} />} />
            <Route
                path="/games/arrow-cube"
                element={<ArrowCube isDark={isDark} toggleTheme={toggleTheme} />}
            />
            <Route
                path="/games/wordle"
                element={<Wordle isDark={isDark} toggleTheme={toggleTheme} />}
            />
            <Route
                path="/games/cryptogram"
                element={<Cryptogram isDark={isDark} toggleTheme={toggleTheme} />}
            />
            <Route
                path="/games/tantrix"
                element={<Tantrix isDark={isDark} toggleTheme={toggleTheme} />}
            />
            <Route path="*" element={<NotFound isDark={isDark} toggleTheme={toggleTheme} />} />
        </Routes>
    );
};

AppRouter.propTypes = {
    isDark: PropTypes.bool.isRequired,
    toggleTheme: PropTypes.func.isRequired,
};

export default AppRouter;
